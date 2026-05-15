import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { cityManifest, type CityEntry } from "@/data/cityManifest";
import { latLngToVector3 } from "./globeData";
import CircleFlag from "@/components/ui/CircleFlag";

interface LivePhotoPinMarkerProps {
  radius: number;
  suppressed: boolean;
  isMobile: boolean;
  onCityClick?: (city: CityEntry) => void;
  activityLevel?: "idle" | "active" | "burst";
}

const LABELS = ["Live from", "New from", "Just dropped in", "Party update from"];
const PHOTO_CITIES = cityManifest.filter((c) => c.photos.length > 0);
const PIN_LIFETIME = 6000;

// Timing/limits per activity level
const ACTIVITY_CONFIG = {
  idle:   { maxPins: 2, spawnMin: 5000, spawnMax: 8000 },
  active: { maxPins: 3, spawnMin: 2000, spawnMax: 4000 },
  burst:  { maxPins: 5, spawnMin: 400,  spawnMax: 1200 },
} as const;

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

interface PinData {
  id: number;
  city: CityEntry;
  label: string;
  photoSrc: string;
  born: number;
}

let pinIdCounter = 0;

/* ─── Single Pin (rendered inside Three.js scene) ─── */

const SinglePin = ({
  pin,
  radius,
  isMobile,
  onCityClick,
  onExpire,
}: {
  pin: PinData;
  radius: number;
  isMobile: boolean;
  onCityClick?: (city: CityEntry) => void;
  onExpire: (id: number) => void;
}) => {
  const [exiting, setExiting] = useState(false);
  const [dotVisible, setDotVisible] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const [edgeScale, setEdgeScale] = useState(1);
  const anchorRef = useRef<THREE.Group>(null);
  // Reuse vector instances — no per-frame allocations / GC pressure.
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);
  // Coalesce per-frame updates: only re-render when values cross meaningful
  // thresholds. Live pins previously called setOpacity + setEdgeScale 60Hz
  // each, which dominated React work during the bonus rounds on iOS.
  const visibleRef = useRef(false);
  const opacityRef = useRef(0);
  const scaleRef = useRef(1);
  const frameTickRef = useRef(Math.floor(Math.random() * 2));

  const pos = useMemo<[number, number, number]>(
    () => latLngToVector3(pin.city.lat, pin.city.lng, radius + 0.02),
    [pin.city.lat, pin.city.lng, radius]
  );

  // Auto-expire with exit animation
  useEffect(() => {
    const exitStart = setTimeout(() => setExiting(true), PIN_LIFETIME - 500);
    const timer = setTimeout(() => onExpire(pin.id), PIN_LIFETIME);
    return () => { clearTimeout(exitStart); clearTimeout(timer); };
  }, [pin.id, onExpire]);

  useFrame(({ camera }) => {
    if (!anchorRef.current) return;
    // Throttle to ~30Hz — fade transitions are 300ms so this is invisible.
    frameTickRef.current = (frameTickRef.current + 1) % 2;
    if (frameTickRef.current !== 0) return;
    anchorRef.current.getWorldPosition(_worldPos);
    camera.getWorldPosition(_camPos);
    _worldPos.normalize();
    _camPos.normalize();
    const dot = _worldPos.dot(_camPos);
    const nextVisible = dot > 0.15;
    if (nextVisible !== visibleRef.current) {
      visibleRef.current = nextVisible;
      setDotVisible(nextVisible);
    }
    if (nextVisible) {
      const t = Math.min(1, (dot - 0.15) / 0.35);
      // Only commit when the change is perceptible (>5%) — avoids 60+
      // setState calls/sec per pin while preserving the easing feel.
      if (Math.abs(t - opacityRef.current) > 0.05) {
        opacityRef.current = t;
        setOpacity(t);
      }
      const nextScale = 0.7 + t * 0.3;
      if (Math.abs(nextScale - scaleRef.current) > 0.015) {
        scaleRef.current = nextScale;
        setEdgeScale(nextScale);
      }
    }
  });

  const showCard = dotVisible && opacity > 0.1;

  return (
    <group position={pos}>
      <group ref={anchorRef} />
      <Html
        center
        style={{
          pointerEvents: showCard ? "auto" : "none",
          opacity: showCard ? opacity : 0,
          transform: `scale(${edgeScale})`,
          transition: "opacity 0.3s ease-out, transform 0.3s ease-out",
        }}
        zIndexRange={[30, 20]}
      >
        <div
          style={{ cursor: "pointer", position: "relative" }}
          onClick={(e) => {
            e.stopPropagation();
            if (onCityClick) {
              onExpire(pin.id);
              onCityClick(pin.city);
            }
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: -8,
              borderRadius: 20,
              border: "1.5px solid hsla(45, 90%, 55%, 0.25)",
              animation: "photo-pin-pulse 2s ease-out forwards",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              borderRadius: 16,
              overflow: "hidden",
              background: "hsla(0, 0%, 100%, 0.96)",
              boxShadow:
                "0 12px 40px hsla(220, 30%, 10%, 0.15), 0 4px 14px hsla(220, 30%, 10%, 0.08)",
              width: isMobile ? 160 : 200,
              animation: exiting
                ? "photo-pin-exit 0.5s ease-in forwards"
                : "photo-pin-entry 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards, photo-pin-float 4s ease-in-out 0.5s infinite",
            }}
          >
            {/* Image — dominant */}
            <div
              style={{
                width: "100%",
                aspectRatio: "4/3",
                overflow: "hidden",
                position: "relative",
              }}
            >
              <img
                src={pin.photoSrc}
                alt={pin.city.name}
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              {/* Subtle warm overlay */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(to top, hsla(0,0%,0%,0.25) 0%, transparent 50%)",
                  pointerEvents: "none",
                }}
              />
              {/* Label overlay on image */}
              <span
                style={{
                  position: "absolute",
                  top: 6,
                  left: 6,
                  fontSize: 8,
                  fontFamily: "'Fredoka', sans-serif",
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "white",
                  background: "hsla(0,0%,0%,0.35)",
                  backdropFilter: "blur(6px)",
                  padding: "2px 7px",
                  borderRadius: 8,
                }}
              >
                {pin.label}
              </span>
            </div>
            {/* Minimal text below */}
            <div style={{ padding: "6px 10px 8px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <CircleFlag flag={pin.city.flag} size={14} title={pin.city.country} />
                <span
                  style={{
                    fontFamily: "'Fredoka', sans-serif",
                    fontWeight: 700,
                    fontSize: 12,
                    color: "hsl(220, 25%, 20%)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {pin.city.name}
                </span>
              </span>
            </div>
          </div>
        </div>
      </Html>
    </group>
  );
};

/* ─── Multi-Pin Manager ─── */

const LivePhotoPinMarker = ({ radius, suppressed, isMobile, onCityClick, activityLevel = "idle" }: LivePhotoPinMarkerProps) => {
  const [pins, setPins] = useState<PinData[]>([]);
  const cycleRef = useRef<ReturnType<typeof setTimeout>>();
  const recentRegionsRef = useRef<string[]>([]);

  const config = ACTIVITY_CONFIG[activityLevel];

  const spawnPin = useCallback(() => {
    setPins((prev) => {
      if (prev.length >= config.maxPins) return prev;

      const activeRegions = prev.map((p) => p.city.region);
      const recent = recentRegionsRef.current;

      let candidates = PHOTO_CITIES.filter(
        (c) => !activeRegions.includes(c.region) && !recent.includes(c.region)
      );
      if (candidates.length === 0) {
        candidates = PHOTO_CITIES.filter((c) => !activeRegions.includes(c.region));
      }
      if (candidates.length === 0) {
        candidates = PHOTO_CITIES.filter((c) => !prev.some((p) => p.city.slug === c.slug));
      }
      if (candidates.length === 0) return prev;

      const city = pickRandom(candidates);
      const photo = pickRandom(city.photos);

      recentRegionsRef.current = [...recent, city.region].slice(-5);

      return [
        ...prev,
        {
          id: ++pinIdCounter,
          city,
          label: pickRandom(LABELS),
          photoSrc: photo.src,
          born: Date.now(),
        },
      ];
    });
  }, [config.maxPins]);

  const removePin = useCallback((id: number) => {
    setPins((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Spawn cycle — reacts to activityLevel changes
  useEffect(() => {
    if (suppressed) return;

    const schedule = () => {
      const delay = config.spawnMin + Math.random() * (config.spawnMax - config.spawnMin);
      cycleRef.current = setTimeout(() => {
        spawnPin();
        schedule();
      }, delay);
    };

    // Burst mode: immediately spawn a few pins
    if (activityLevel === "burst") {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => spawnPin(), i * 300);
      }
    }

    const initial = setTimeout(() => {
      spawnPin();
      schedule();
    }, activityLevel === "burst" ? 500 : 2000);

    return () => {
      clearTimeout(initial);
      if (cycleRef.current) clearTimeout(cycleRef.current);
    };
  }, [suppressed, spawnPin, activityLevel, config.spawnMin, config.spawnMax]);

  // Clear all when suppressed
  useEffect(() => {
    if (suppressed) setPins([]);
  }, [suppressed]);

  return (
    <>
      {pins.map((pin) => (
        <SinglePin
          key={pin.id}
          pin={pin}
          radius={radius}
          isMobile={isMobile}
          onCityClick={onCityClick}
          onExpire={removePin}
        />
      ))}
    </>
  );
};

export default LivePhotoPinMarker;
