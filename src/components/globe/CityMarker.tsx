import { memo, useRef, useState, useMemo, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlobeCity, latLngToVector3 } from "./globeData";
import { useRsvpReady } from "@/hooks/use-rsvp-ready";
import { normalizeKey } from "@/lib/rsvpEvents";
import CircleFlag from "@/components/ui/CircleFlag";
import { isGlobeDragging } from "@/lib/globeDragState";
import { subscribeGlobeHoverClear } from "@/lib/globeHoverState";
import { useGlobeSelected } from "@/lib/globeSelectionState";

// Cache hover-capable media query once. Touch devices (iOS Safari, most
// Android) report `hover: none`, so we never flip into "hovered" state from
// synthetic mouseenter events that fire after a tap-and-drag — the most
// common cause of stuck hover labels on mobile.
const canHover = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(hover: hover)").matches;

// No-op raycast assigned to invisible anchor groups so R3F's pointer
// dispatcher doesn't traverse them on every move event. Mobile Safari sees
// 150-460 of these per scene, so the savings compound.
const noRaycast = () => null;

interface CityMarkerProps {
  city: GlobeCity;
  radius: number;
  onSelect: (city: GlobeCity) => void;
  // Selection now flows through a per-slug subscription (useGlobeSelected)
  // instead of a prop, so changing selection only re-renders the two markers
  // whose isSelected actually flipped — not all 150-460 markers.
  globeRef: React.RefObject<THREE.Group>;
}

/* ── Dot sizes in CSS px ── */
const DOT_SIZE = 7;
const DOT_SIZE_PHOTO = 10;
// Generous invisible hit area — forgiving precision in dense regions.
// Visible dots stay small; the click target is much larger.
const HIT_SIZE = 44;

const CityMarkerInner = ({ city, radius, onSelect, globeRef }: CityMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.02), [city.lat, city.lng, radius]);
  const isSelected = useGlobeSelected(city.slug);
  const hasPhotos = city.photos.length > 0;
  const rsvpReady = useRsvpReady();
  const isRsvpReady = useMemo(
    () => rsvpReady.has(normalizeKey(city.slug)) || rsvpReady.has(normalizeKey(city.name)),
    [rsvpReady, city.slug, city.name],
  );

  // Reuse two THREE.Vector3 instances for the lifetime of the marker — avoids
  // 4 allocations × ~150-460 markers × 60Hz = thousands of GC objects/sec on iOS.
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);
  const anchorRef = useRef<THREE.Group>(null);
  // Track the boolean visible state in a ref so we only call setState when it
  // actually flips (horizon crossing). Without this, setState fires every
  // frame for every marker — React bails on equal primitives but still pays
  // the dispatcher cost N×60Hz, which dominates the mobile profile.
  const visibleRef = useRef(false);
  // Stagger the visibility check across frames (~20Hz). The opacity transition
  // is 200ms, so a 50ms check cadence is visually identical and cuts the dot-
  // product work to a third on iOS Safari.
  const frameTickRef = useRef(Math.floor(Math.random() * 3));

  useFrame(({ camera }) => {
    if (!anchorRef.current) return;
    // While the user is actively dragging the globe, skip the visibility
    // dot-product entirely. The last computed value remains correct enough
    // (the marker is moving with the globe), and we save N×60Hz work plus
    // any setState fan-out. Critical for mobile Safari smoothness.
    if (isGlobeDragging()) return;
    frameTickRef.current = (frameTickRef.current + 1) % 3;
    if (frameTickRef.current !== 0) return;
    anchorRef.current.getWorldPosition(_worldPos);
    camera.getWorldPosition(_camPos);
    // Normalize in place — no .clone() allocation.
    _worldPos.normalize();
    _camPos.normalize();
    const next = _worldPos.dot(_camPos) > 0.15;
    if (next !== visibleRef.current) {
      visibleRef.current = next;
      setVisible(next);
    }
  });

  // Centralized hover-clear: any caller (drag start, card open, outside click,
  // pointerleave from globe wrapper) can broadcast and we reset cleanly.
  // Always reset cursor too — important on desktop when a marker unmounts
  // mid-hover (cluster re-bucketing) and would otherwise leave the document
  // cursor stuck as "pointer".
  const clearHover = useCallback(() => {
    setHovered(false);
    if (canHover()) document.body.style.cursor = "auto";
  }, []);

  useEffect(() => subscribeGlobeHoverClear(clearHover), [clearHover]);

  // Reset cursor on unmount (cluster re-bucketing during scroll/zoom can
  // unmount a hovered marker without ever firing pointerleave).
  useEffect(() => () => {
    if (canHover()) document.body.style.cursor = "auto";
  }, []);

  // If selection moves elsewhere while we were hovered, clear our hover.
  // (When we are the newly selected city, we keep hover — it merges naturally
  // with the selected style.)
  useEffect(() => {
    if (!isSelected) clearHover();
  }, [isSelected, clearHover]);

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
      <group ref={anchorRef} raycast={noRaycast} />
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
          // Touch devices don't have hover and writing to body.style.cursor
          // forces a style recalc — skip on coarse pointers (iOS Safari).
          // Use pointer events (not mouse) so cancel/leave fire reliably on
          // touch+drag, stylus, and trackpad gestures. Hover-only effects are
          // still gated by `(hover: hover)` so touch devices never latch a
          // hovered state from synthetic mouse events.
          onPointerEnter={() => { if (canHover()) { setHovered(true); document.body.style.cursor = "pointer"; } }}
          onPointerLeave={() => { setHovered(false); if (canHover()) document.body.style.cursor = "auto"; }}
          onPointerCancel={() => { setHovered(false); if (canHover()) document.body.style.cursor = "auto"; }}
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

          {/* Compact tooltip — hover / selected only */}
          {(hovered || isSelected) && (
            <div
              style={{
                position: "absolute",
                bottom: size + 8,
                left: "50%",
                transform: "translateX(-50%)",
                whiteSpace: "nowrap",
                padding: "6px 10px 6px 8px",
                fontFamily: "'Fredoka', sans-serif",
                borderRadius: 12,
                background: "hsla(0,0%,100%,0.97)",
                border: "1.5px solid hsla(220,20%,70%,0.55)",
                boxShadow: "0 6px 18px hsla(220,30%,15%,0.16)",
                display: "flex",
                alignItems: "center",
                gap: 8,
                pointerEvents: "auto",
              }}
              onClick={(e) => { e.stopPropagation(); handleClick(); }}
            >
              <CircleFlag flag={city.flag} size={14} title={city.country} />
              <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05, alignItems: "flex-start" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "hsl(220,25%,18%)" }}>
                  {city.name}
                </span>
                <span style={{ fontSize: 9, fontWeight: 500, color: "hsl(220,15%,45%)", letterSpacing: "0.01em" }}>
                  {city.country}
                </span>
              </div>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  padding: "4px 8px",
                  borderRadius: 9999,
                  background: isActiveRed ? "hsl(5, 85%, 50%)" : "hsl(220, 25%, 25%)",
                  color: "white",
                }}
              >
                View party
              </span>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
};

// memo: with selection out of props and onSelect stabilized by StylizedGlobe,
// shallow-equal props means the marker tree skips reconciliation entirely on
// drag, hover-pause, and unrelated selection changes.
const CityMarker = memo(CityMarkerInner);

export default CityMarker;
