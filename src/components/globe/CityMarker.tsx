import { useRef, useState, useMemo, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlobeCity, latLngToVector3 } from "./globeData";
import { useRsvpReady } from "@/hooks/use-rsvp-ready";
import { normalizeKey } from "@/lib/rsvpEvents";
import CircleFlag from "@/components/ui/CircleFlag";

interface CityMarkerProps {
  city: GlobeCity;
  radius: number;
  onSelect: (city: GlobeCity) => void;
  selectedSlug: string | null;
  globeRef: React.RefObject<THREE.Group>;
}

/* ── Dot sizes in CSS px ── */
const DOT_SIZE = 7;
const DOT_SIZE_PHOTO = 10;
// Generous invisible hit area — forgiving precision in dense regions.
// Visible dots stay small; the click target is much larger.
const HIT_SIZE = 44;

const CityMarker = ({ city, radius, onSelect, selectedSlug, globeRef }: CityMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.02), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;
  const hasPhotos = city.photos.length > 0;
  const rsvpReady = useRsvpReady();
  const isRsvpReady = useMemo(
    () => rsvpReady.has(normalizeKey(city.slug)) || rsvpReady.has(normalizeKey(city.name)),
    [rsvpReady, city.slug, city.name],
  );

  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);
  const anchorRef = useRef<THREE.Group>(null);

  useFrame(({ camera, clock }) => {
    if (!anchorRef.current) return;
    anchorRef.current.getWorldPosition(_worldPos);
    camera.getWorldPosition(_camPos);
    const dot = _worldPos.clone().normalize().dot(_camPos.clone().normalize());
    setVisible(dot > 0.15);
  });

  const handleClick = useCallback(() => {
    onSelect(city);
  }, [city, onSelect]);

  const size = hasPhotos ? DOT_SIZE_PHOTO : DOT_SIZE;

  // Live RSVP-open events should read as "active red" regardless of whether
  // we happen to have curated photos for that city in the manifest.
  const isActiveRed = hasPhotos || isRsvpReady;

  const fill = isSelected
    ? "hsl(45, 90%, 55%)"
    : hovered
      ? "hsl(20, 85%, 52%)"
      : isActiveRed
        ? "hsl(5, 85%, 50%)"
        : "hsl(30, 45%, 55%)";

  const stroke = isSelected
    ? "hsl(45, 70%, 40%)"
    : hovered
      ? "hsl(15, 75%, 38%)"
      : isActiveRed
        ? "hsl(5, 70%, 38%)"
        : "hsl(30, 30%, 40%)";

  /* Subtle idle pulse via CSS animation */
  const pulseStyle = (!hovered && !isSelected)
    ? "marker-pulse"
    : "";

  return (
    <group position={pos}>
      <group ref={anchorRef} />
      <Html
        center
        style={{
          pointerEvents: visible ? "auto" : "none",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.2s ease-out",
        }}
        zIndexRange={[20, 10]}
      >
        <div
          style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}
          onMouseEnter={() => { setHovered(true); document.body.style.cursor = "pointer"; }}
          onMouseLeave={() => { setHovered(false); document.body.style.cursor = "auto"; }}
          onClick={(e) => { e.stopPropagation(); handleClick(); }}
        >
          {/* Subtle RSVP-ready ring (live event) */}
          {isRsvpReady && !isSelected && (
            <div
              aria-hidden
              className="marker-rsvp-ring"
              style={{
                position: "absolute",
                top: -3,
                left: -3,
                width: size + 6,
                height: size + 6,
                borderRadius: "50%",
                border: "1.5px solid hsla(5, 85%, 50%, 0.55)",
                pointerEvents: "none",
              }}
            />
          )}
          {/* The dot */}
          <div
            className={pulseStyle}
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              background: fill,
              border: `1.5px solid ${stroke}`,
              boxShadow: (hovered || isSelected)
                ? `0 0 0 3px ${isSelected ? "hsla(45,90%,55%,0.35)" : "hsla(20,85%,52%,0.3)"}`
                : isRsvpReady
                  ? "0 0 0 1.5px hsla(5,85%,50%,0.18), 0 1px 2px hsla(220,30%,15%,0.15)"
                  : "0 1px 2px hsla(220,30%,15%,0.15)",
              transition: "all 0.15s ease-out",
              cursor: "pointer",
            }}
          />

          {/* Invisible hit area */}
          <div
            style={{
              position: "absolute",
              top: -(HIT_SIZE - size) / 2,
              left: -(HIT_SIZE - size) / 2,
              width: HIT_SIZE,
              height: HIT_SIZE,
              borderRadius: "50%",
            }}
          />

          {/* Label chip — hover / selected only */}
          {(hovered || isSelected) && (
            <div
              style={{
                position: "absolute",
                bottom: size + 6,
                left: "50%",
                transform: "translateX(-50%)",
                whiteSpace: "nowrap",
                padding: "3px 10px",
                fontSize: "10px",
                fontFamily: "'Fredoka', sans-serif",
                fontWeight: isSelected ? 700 : 600,
                letterSpacing: "0.01em",
                borderRadius: "9999px",
                background: isSelected ? "hsl(5, 85%, 50%)" : "hsla(0,0%,100%,0.97)",
                color: isSelected ? "white" : "hsl(220,25%,25%)",
                border: `1.5px solid ${isSelected ? "hsl(5,85%,42%)" : "hsla(220,20%,70%,0.6)"}`,
                boxShadow: isSelected
                  ? "0 2px 10px hsla(5,85%,50%,0.35)"
                  : "0 2px 8px hsla(220,30%,15%,0.12)",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                pointerEvents: "auto",
              }}
            >
              <CircleFlag flag={city.flag} size={11} title={city.country} />
              <span>{city.name}</span>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
};

export default CityMarker;
