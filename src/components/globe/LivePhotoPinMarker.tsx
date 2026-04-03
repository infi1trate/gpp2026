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

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const LivePhotoPinMarker = ({ radius, suppressed, isMobile, onCityClick }: LivePhotoPinMarkerProps) => {
  const [activeCity, setActiveCity] = useState<CityEntry | null>(null);
  const [label, setLabel] = useState("");
  const [photoSrc, setPhotoSrc] = useState("");
  const [visible, setVisible] = useState(false);
  const [dotVisible, setDotVisible] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const [edgeScale, setEdgeScale] = useState(1);

  const lastSlugRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const cycleRef = useRef<ReturnType<typeof setTimeout>>();
  const anchorRef = useRef<THREE.Group>(null);
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);

  const pos = useMemo<[number, number, number]>(() => {
    if (!activeCity) return [0, 0, 0];
    return latLngToVector3(activeCity.lat, activeCity.lng, radius + 0.02);
  }, [activeCity, radius]);

  // Visibility check per frame — backside culling + edge fade
  useFrame(({ camera }) => {
    if (!anchorRef.current || !activeCity) {
      if (dotVisible) setDotVisible(false);
      return;
    }
    anchorRef.current.getWorldPosition(_worldPos);
    camera.getWorldPosition(_camPos);
    const dot = _worldPos.clone().normalize().dot(_camPos.clone().normalize());

    // dot > 0.15 = front-facing, fade near edges
    if (dot > 0.15) {
      if (!dotVisible) setDotVisible(true);
      // Smooth fade: full at dot=0.5+, fading at 0.15-0.5
      const t = Math.min(1, (dot - 0.15) / 0.35);
      setOpacity(t);
      // Scale down near edges
      setEdgeScale(0.7 + t * 0.3);
    } else {
      if (dotVisible) setDotVisible(false);
    }
  });

  const getInterval = useCallback(() => {
    const base = isMobile ? 16000 : 12000;
    const jitter = 8000;
    return base + Math.random() * jitter;
  }, [isMobile]);

  const showPin = useCallback(() => {
    if (PHOTO_CITIES.length === 0) return;
    let city = pickRandom(PHOTO_CITIES);
    let attempts = 0;
    while (city.slug === lastSlugRef.current && attempts < 5) {
      city = pickRandom(PHOTO_CITIES);
      attempts++;
    }
    lastSlugRef.current = city.slug;
    const photo = pickRandom(city.photos);
    setActiveCity(city);
    setLabel(pickRandom(LABELS));
    setPhotoSrc(photo.src);
    setVisible(true);

    timerRef.current = setTimeout(() => setVisible(false), isMobile ? 5000 : 6000);
  }, [isMobile]);

  const scheduleCycle = useCallback(() => {
    cycleRef.current = setTimeout(() => {
      if (!suppressed) showPin();
      scheduleCycle();
    }, getInterval());
  }, [suppressed, showPin, getInterval]);

  useEffect(() => {
    const initial = setTimeout(() => {
      if (!suppressed) showPin();
      scheduleCycle();
    }, isMobile ? 10000 : 6000);

    return () => {
      clearTimeout(initial);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (cycleRef.current) clearTimeout(cycleRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (suppressed && visible) setVisible(false);
  }, [suppressed, visible]);

  const handleClick = useCallback(() => {
    if (activeCity && onCityClick) {
      setVisible(false);
      onCityClick(activeCity);
    }
  }, [activeCity, onCityClick]);

  if (!activeCity || !visible) return null;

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
          onClick={(e) => { e.stopPropagation(); handleClick(); }}
        >
          {/* Pulse ring */}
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

          {/* Card */}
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
              boxShadow: "0 8px 28px hsla(220, 30%, 10%, 0.12), 0 2px 8px hsla(220, 30%, 10%, 0.06)",
              maxWidth: isMobile ? 180 : 200,
              animation: "photo-pin-entry 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
            }}
          >
            {/* Thumbnail */}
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
                src={photoSrc}
                alt={activeCity.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(135deg, hsla(45, 90%, 55%, 0.12) 0%, transparent 60%)",
                  pointerEvents: "none",
                }}
              />
            </div>

            {/* Text */}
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
                {label}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 3, marginTop: 2 }}>
                <span style={{ fontSize: 11, lineHeight: 1 }}>{activeCity.flag}</span>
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
                  {activeCity.name}
                </span>
              </span>
            </div>
          </div>
        </div>
      </Html>
    </group>
  );
};

export default LivePhotoPinMarker;
