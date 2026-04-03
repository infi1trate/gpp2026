import { useRef, useState, useMemo, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { cityManifest, type CityEntry } from "@/data/cityManifest";
import { latLngToVector3 } from "./globeData";

interface LivePhotoPinMarkerProps {
  radius: number;
  suppressed: boolean;
  isMobile: boolean;
  onCityClick?: (city: CityEntry) => void;
}

const LABELS = ["Live from", "New from", "Just dropped in", "Party update from"];
const PHOTO_CITIES = cityManifest.filter((c) => c.photos.length > 0);
const MAX_PINS = 3;
const PIN_LIFETIME = 6000;
const SPAWN_MIN = 3000;
const SPAWN_MAX = 6000;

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
  const [dotVisible, setDotVisible] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const [edgeScale, setEdgeScale] = useState(1);
  const anchorRef = useRef<THREE.Group>(null);
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);

  const pos = useMemo<[number, number, number]>(
    () => latLngToVector3(pin.city.lat, pin.city.lng, radius + 0.02),
    [pin.city.lat, pin.city.lng, radius]
  );

  // Auto-expire
  useEffect(() => {
    const timer = setTimeout(() => onExpire(pin.id), PIN_LIFETIME);
    return () => clearTimeout(timer);
  }, [pin.id, onExpire]);

  useFrame(({ camera }) => {
    if (!anchorRef.current) return;
    anchorRef.current.getWorldPosition(_worldPos);
    camera.getWorldPosition(_camPos);
    const dot = _worldPos.clone().normalize().dot(_camPos.clone().normalize());
    if (dot > 0.15) {
      if (!dotVisible) setDotVisible(true);
      const t = Math.min(1, (dot - 0.15) / 0.35);
      setOpacity(t);
      setEdgeScale(0.7 + t * 0.3);
    } else {
      if (dotVisible) setDotVisible(false);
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
              inset: -6,
              borderRadius: 16,
              border: "1.5px solid hsla(45, 90%, 55%, 0.3)",
              animation: "photo-pin-pulse 2s ease-out forwards",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              paddingRight: 10,
              borderRadius: 14,
              overflow: "hidden",
              background: "hsla(0, 0%, 100%, 0.94)",
              backdropFilter: "blur(16px)",
              border: "1px solid hsla(220, 20%, 80%, 0.25)",
              boxShadow:
                "0 8px 28px hsla(220, 30%, 10%, 0.12), 0 2px 8px hsla(220, 30%, 10%, 0.06)",
              maxWidth: isMobile ? 180 : 200,
              animation: "photo-pin-entry 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
            }}
          >
            <div
              style={{
                width: isMobile ? 40 : 46,
                height: isMobile ? 40 : 46,
                flexShrink: 0,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <img
                src={pin.photoSrc}
                alt={pin.city.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(135deg, hsla(45, 90%, 55%, 0.12) 0%, transparent 60%)",
                  pointerEvents: "none",
                }}
              />
            </div>
            <div style={{ minWidth: 0, padding: "6px 0" }}>
              <span
                style={{
                  display: "block",
                  fontSize: 7,
                  fontFamily: "'Fredoka', sans-serif",
                  fontWeight: 500,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "hsl(5, 85%, 50%)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {pin.label}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 3, marginTop: 2 }}>
                <span style={{ fontSize: 11, lineHeight: 1 }}>{pin.city.flag}</span>
                <span
                  style={{
                    fontFamily: "'Fredoka', sans-serif",
                    fontWeight: 700,
                    fontSize: 10,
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

const LivePhotoPinMarker = ({ radius, suppressed, isMobile, onCityClick }: LivePhotoPinMarkerProps) => {
  const [pins, setPins] = useState<PinData[]>([]);
  const cycleRef = useRef<ReturnType<typeof setTimeout>>();
  const recentRegionsRef = useRef<string[]>([]);

  const spawnPin = useCallback(() => {
    setPins((prev) => {
      if (prev.length >= MAX_PINS) return prev;

      const activeRegions = prev.map((p) => p.city.region);
      const recent = recentRegionsRef.current;

      // Prefer cities from regions not currently shown or recently used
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
  }, []);

  const removePin = useCallback((id: number) => {
    setPins((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Spawn cycle
  useEffect(() => {
    const schedule = () => {
      const delay = SPAWN_MIN + Math.random() * (SPAWN_MAX - SPAWN_MIN);
      cycleRef.current = setTimeout(() => {
        if (!suppressed) spawnPin();
        schedule();
      }, delay);
    };

    // Initial spawn after short delay
    const initial = setTimeout(() => {
      if (!suppressed) spawnPin();
      schedule();
    }, 2000);

    return () => {
      clearTimeout(initial);
      if (cycleRef.current) clearTimeout(cycleRef.current);
    };
  }, [suppressed, spawnPin]);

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
