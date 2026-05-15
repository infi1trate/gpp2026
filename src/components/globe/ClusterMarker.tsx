import { memo, useRef, useState, useMemo, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlobeCity, latLngToVector3 } from "./globeData";
import { isGlobeDragging } from "@/lib/globeDragState";
import { subscribeGlobeHoverClear } from "@/lib/globeHoverState";

// Cache hover-capable check; touch devices never set hover state.
const canHover = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(hover: hover)").matches;

// See CityMarker.tsx — invisible anchor group is excluded from raycasting.
const noRaycast = () => null;

interface ClusterMarkerProps {
  position: [number, number, number];
  count: number;
  hasActive: boolean;
  onZoomToCluster: (target: THREE.Vector3) => void;
}

const ClusterMarkerInner = ({ position, count, hasActive, onZoomToCluster }: ClusterMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const anchorRef = useRef<THREE.Group>(null);
  // Reuse vectors — avoid GC pressure on iOS where many cluster markers
  // share the same per-frame visibility check.
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);
  const visibleRef = useRef(false);
  const frameTickRef = useRef(Math.floor(Math.random() * 3));

  useFrame(({ camera }) => {
    if (!anchorRef.current) return;
    // Skip per-frame visibility math while the user drags — see CityMarker.tsx
    // comment. Mobile Safari sees the largest win here.
    if (isGlobeDragging()) return;
    frameTickRef.current = (frameTickRef.current + 1) % 3;
    if (frameTickRef.current !== 0) return;
    anchorRef.current.getWorldPosition(_worldPos);
    camera.getWorldPosition(_camPos);
    _worldPos.normalize();
    _camPos.normalize();
    const next = _worldPos.dot(_camPos) > 0.15;
    if (next !== visibleRef.current) {
      visibleRef.current = next;
      setVisible(next);
    }
  });

  // Centralized hover-clear (drag start, card open, outside click, wrapper
  // pointerleave). Also reset cursor on unmount — clusters re-bucket as the
  // user zooms, so a hovered cluster can vanish without firing pointerleave.
  const clearHover = useCallback(() => {
    setHovered(false);
    if (canHover()) document.body.style.cursor = "auto";
  }, []);
  useEffect(() => subscribeGlobeHoverClear(clearHover), [clearHover]);
  useEffect(() => () => {
    if (canHover()) document.body.style.cursor = "auto";
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!anchorRef.current) return;
    // Read fresh world position for the zoom target (independent of throttled
    // visibility check above).
    anchorRef.current.getWorldPosition(_worldPos);
    onZoomToCluster(_worldPos.clone());
  }, [onZoomToCluster, _worldPos]);

  // Render a cluster as a small "field" of overlapping dots (not a single
  // analytics-y badge). Preserves the sense of density at-a-glance.
  const DOT = 7;
  const HIT = 44;
  // Up to 5 visible mini-dots arranged in a tight scatter.
  const visibleDots = Math.min(5, count);
  const scatterRadius = Math.min(11, 5 + Math.log2(Math.max(2, count)) * 1.6);
  const scatter = useMemo(() => {
    const pts: { x: number; y: number; s: number }[] = [];
    for (let i = 0; i < visibleDots; i++) {
      if (i === 0) { pts.push({ x: 0, y: 0, s: 1 }); continue; }
      const a = (i / visibleDots) * Math.PI * 2 + 0.6;
      const r = scatterRadius * (0.55 + 0.45 * ((i % 2) ? 1 : 0.7));
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.85 - i * 0.05 });
    }
    return pts;
  }, [visibleDots, scatterRadius]);

  const dotFill = hasActive ? "hsl(5, 85%, 50%)" : "hsl(30, 50%, 55%)";
  const dotStroke = hasActive ? "hsl(5, 70%, 38%)" : "hsl(30, 35%, 40%)";
  const haloColor = hasActive ? "hsla(5, 85%, 55%, 0.16)" : "hsla(30, 55%, 55%, 0.14)";
  const haloSize = Math.min(38, 18 + Math.log2(Math.max(2, count)) * 3);

  return (
    <group position={position}>
      <group ref={anchorRef} raycast={noRaycast} />
      <Html
        center
        style={{
          pointerEvents: visible ? "auto" : "none",
          opacity: visible ? 1 : 0,
          transition: "opacity 0.2s ease-out",
        }}
        zIndexRange={[18, 8]}
      >
        <div
          // Pointer events fire reliably on touch + cancel — see CityMarker.
          onPointerEnter={() => { if (canHover()) { setHovered(true); document.body.style.cursor = "zoom-in"; } }}
          onPointerLeave={() => { setHovered(false); if (canHover()) document.body.style.cursor = "auto"; }}
          onPointerCancel={() => { setHovered(false); if (canHover()) document.body.style.cursor = "auto"; }}
          onClick={handleClick}
          style={{
            position: "relative",
            width: HIT,
            height: HIT,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "zoom-in",
            userSelect: "none",
          }}
          aria-label={`${count} parties — zoom in`}
          title={`${count} parties nearby`}
        >
          {/* Soft density halo behind the dot field */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              width: haloSize,
              height: haloSize,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${haloColor} 0%, transparent 70%)`,
              transform: hovered ? "scale(1.2)" : "scale(1)",
              transition: "transform 0.18s ease-out",
              pointerEvents: "none",
            }}
          />
          {/* Mini-dot field — preserves perceived density */}
          {scatter.map((p, i) => (
            <div
              key={i}
              aria-hidden={i > 0}
              style={{
                position: "absolute",
                width: DOT * p.s,
                height: DOT * p.s,
                borderRadius: "50%",
                background: dotFill,
                border: `1.25px solid ${dotStroke}`,
                transform: `translate(${p.x}px, ${p.y}px)`,
                boxShadow: i === 0 && hovered
                  ? `0 0 0 3px ${hasActive ? "hsla(5,85%,50%,0.28)" : "hsla(30,50%,55%,0.28)"}`
                  : "0 1px 2px hsla(220,30%,15%,0.18)",
                transition: "box-shadow 0.15s ease-out",
                zIndex: i === 0 ? 2 : 1,
              }}
            />
          ))}
        </div>
      </Html>
    </group>
  );
};

// memo: cluster props are stable across drag/hover-pause, so the cluster
// tree no longer reconciles on those signals.
const ClusterMarker = memo(ClusterMarkerInner);
export default ClusterMarker;

// Compute clusters from a flat list of cities based on angular threshold
// derived from camera distance. Greedy single-pass; sorted by "richness" so
// the primary city (clusters of 1 still surface naturally as single markers).
export interface SingleEntry {
  kind: "single";
  city: GlobeCity;
}
export interface ClusterEntry {
  kind: "cluster";
  primary: GlobeCity;
  cities: GlobeCity[];
  position: [number, number, number];
  hasActive: boolean;
}
export type GlobeMarkerEntry = SingleEntry | ClusterEntry;

export function buildClusters(
  cities: GlobeCity[],
  camDist: number,
  globeRadius: number,
  hasActive: (c: GlobeCity) => boolean,
): GlobeMarkerEntry[] {
  // No clustering when zoomed in close — each marker stands on its own.
  // Keep individual dots visible across the whole default zoom range.
  // Only cluster when truly far out, and even then use a tight angular
  // threshold so visible density survives.
  if (camDist < 6.2) {
    return cities.map((c) => ({ kind: "single", city: c }));
  }
  // Map distance → angular threshold (radians). Tight clusters only.
  const t = Math.min(1, (camDist - 6.2) / (8.5 - 6.2));
  const threshold = 0.018 + t * 0.035; // ~1.0° → ~3.0°
  const cosT = Math.cos(threshold);

  // Pre-sort: prefer cities with photos / active state as cluster seeds so
  // the primary representative looks meaningful when zoomed out.
  const sorted = [...cities].sort((a, b) => {
    const ap = (hasActive(a) ? 100 : 0) + a.photos.length;
    const bp = (hasActive(b) ? 100 : 0) + b.photos.length;
    return bp - ap;
  });

  const clusters: { center: THREE.Vector3; cities: GlobeCity[]; primary: GlobeCity; hasActive: boolean }[] = [];
  for (const c of sorted) {
    const [x, y, z] = latLngToVector3(c.lat, c.lng, 1);
    const v = new THREE.Vector3(x, y, z);
    let placed = false;
    for (const cl of clusters) {
      if (cl.center.dot(v) > cosT) {
        cl.cities.push(c);
        cl.center.add(v).normalize();
        if (hasActive(c)) cl.hasActive = true;
        placed = true;
        break;
      }
    }
    if (!placed) {
      clusters.push({ center: v.clone(), cities: [c], primary: c, hasActive: hasActive(c) });
    }
  }

  return clusters.map<GlobeMarkerEntry>((cl) => {
    if (cl.cities.length === 1) return { kind: "single", city: cl.cities[0] };
    const surface = cl.center.clone().multiplyScalar(globeRadius + 0.02);
    return {
      kind: "cluster",
      primary: cl.primary,
      cities: cl.cities,
      position: [surface.x, surface.y, surface.z],
      hasActive: cl.hasActive,
    };
  });
}
