import { useRef, useState, useMemo, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlobeCity, latLngToVector3 } from "./globeData";

interface ClusterMarkerProps {
  position: [number, number, number];
  count: number;
  hasActive: boolean;
  onZoomToCluster: (target: THREE.Vector3) => void;
}

const ClusterMarker = ({ position, count, hasActive, onZoomToCluster }: ClusterMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const anchorRef = useRef<THREE.Group>(null);
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    if (!anchorRef.current) return;
    anchorRef.current.getWorldPosition(_worldPos);
    camera.getWorldPosition(_camPos);
    const dot = _worldPos.clone().normalize().dot(_camPos.clone().normalize());
    setVisible(dot > 0.15);
  });

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!anchorRef.current) return;
    anchorRef.current.getWorldPosition(_worldPos);
    onZoomToCluster(_worldPos.clone());
  }, [onZoomToCluster, _worldPos]);

  // Visible dot stays small (matches single-city dots). Soft halo grows
  // gently with cluster size to suggest density without analytics-y badges.
  const DOT = 8;
  const haloSize = Math.min(34, 14 + Math.log2(Math.max(2, count)) * 4);
  const HIT = 44;

  const dotFill = hasActive ? "hsl(5, 85%, 50%)" : "hsl(30, 50%, 55%)";
  const dotStroke = hasActive ? "hsl(5, 70%, 38%)" : "hsl(30, 35%, 40%)";
  const haloColor = hasActive ? "hsla(5, 85%, 55%, 0.22)" : "hsla(30, 55%, 55%, 0.18)";

  return (
    <group position={position}>
      <group ref={anchorRef} />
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
          onMouseEnter={() => { setHovered(true); document.body.style.cursor = "zoom-in"; }}
          onMouseLeave={() => { setHovered(false); document.body.style.cursor = "auto"; }}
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
          {/* Soft density halo — radial gradient, no border, no number */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              width: haloSize,
              height: haloSize,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${haloColor} 0%, transparent 70%)`,
              transform: hovered ? "scale(1.25)" : "scale(1)",
              transition: "transform 0.18s ease-out",
              pointerEvents: "none",
            }}
          />
          {/* Primary dot — same vocabulary as a single CityMarker */}
          <div
            style={{
              position: "relative",
              width: DOT,
              height: DOT,
              borderRadius: "50%",
              background: dotFill,
              border: `1.5px solid ${dotStroke}`,
              boxShadow: hovered
                ? `0 0 0 3px ${hasActive ? "hsla(5,85%,50%,0.28)" : "hsla(30,50%,55%,0.28)"}`
                : "0 1px 2px hsla(220,30%,15%,0.18)",
              transition: "box-shadow 0.15s ease-out",
            }}
          />
        </div>
      </Html>
    </group>
  );
};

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
  if (camDist < 4.0) {
    return cities.map((c) => ({ kind: "single", city: c }));
  }
  // Map distance → angular threshold (radians). Wider clusters when farther.
  const t = Math.min(1, (camDist - 4.0) / (8.5 - 4.0));
  const threshold = 0.045 + t * 0.10; // ~2.6° → ~8.3°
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
