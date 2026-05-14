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

  // Size scales mildly with cluster size, capped to stay tidy.
  const size = Math.min(28, 16 + Math.log2(Math.max(2, count)) * 3);
  const fill = hasActive ? "hsl(5, 85%, 50%)" : "hsl(30, 50%, 55%)";
  const stroke = hasActive ? "hsl(5, 70%, 38%)" : "hsl(30, 35%, 40%)";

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
            width: size,
            height: size,
            borderRadius: "50%",
            background: fill,
            border: `1.5px solid ${stroke}`,
            color: "white",
            fontFamily: "'Fredoka', sans-serif",
            fontWeight: 700,
            fontSize: Math.max(10, Math.min(13, size * 0.45)),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "zoom-in",
            boxShadow: hovered
              ? `0 0 0 4px ${hasActive ? "hsla(5,85%,50%,0.28)" : "hsla(30,50%,55%,0.28)"}, 0 2px 8px hsla(220,30%,15%,0.18)`
              : "0 1px 3px hsla(220,30%,15%,0.2)",
            transition: "box-shadow 0.15s ease-out",
            userSelect: "none",
          }}
          aria-label={`${count} parties — zoom in`}
          title={`${count} parties nearby — click to zoom in`}
        >
          {count}
          {/* Generous invisible hit ring */}
          <div
            style={{
              position: "absolute",
              inset: -((44 - size) / 2),
              borderRadius: "50%",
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
