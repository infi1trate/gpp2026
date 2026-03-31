import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlobeCity, latLngToVector3 } from "./globeData";

interface CityMarkerProps {
  city: GlobeCity;
  radius: number;
  onSelect: (city: GlobeCity) => void;
  selectedSlug: string | null;
  globeRef: React.RefObject<THREE.Group>;
}

const CityMarker = ({ city, radius, onSelect, selectedSlug, globeRef }: CityMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const markerRef = useRef<THREE.Mesh>(null);
  const visRef = useRef(0);
  const pulseRef = useRef(0);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.015), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;
  const hasPhotos = city.photos.length > 0;

  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camDir = useMemo(() => new THREE.Vector3(0, 0, 1), []);

  useFrame((state, delta) => {
    if (!markerRef.current || !globeRef.current) return;

    markerRef.current.getWorldPosition(_worldPos);
    const dot = _worldPos.clone().normalize().dot(_camDir);

    // Smooth visibility based on facing camera
    const targetVis = dot > 0.15 ? 1 : dot > 0.0 ? dot / 0.15 : 0;
    visRef.current += (targetVis - visRef.current) * 0.15;
    pulseRef.current += delta;

    // Billboard: make marker always face camera
    if (dot > 0.01) {
      markerRef.current.lookAt(state.camera.position);
    }
  });

  const vis = visRef.current;
  const showLabel = (hovered || isSelected) && vis > 0.3;

  // Dot sizing: cities with photos get a larger dot
  const dotRadius = hasPhotos ? 0.022 : 0.015;

  // Colors using the design system palette
  const dotColor = isSelected
    ? "#f6c944" // accent yellow
    : hovered
    ? "#e8601f"
    : hasPhotos
    ? "#d94f00" // primary-ish
    : "#c49a6c"; // muted warm

  // Subtle pulse for photo cities
  const pulse = hasPhotos ? 0.85 + Math.sin(pulseRef.current * 2.0) * 0.15 : 1;

  const handleClick = (e?: React.MouseEvent | THREE.Event) => {
    if (e && "stopPropagation" in e) (e as any).stopPropagation();
    onSelect(city);
  };

  const pointerHandlers = {
    onPointerOver: (e: THREE.Event) => {
      (e as any).stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "auto";
    },
    onClick: (e: THREE.Event) => handleClick(e),
  };

  return (
    <group position={pos}>
      {/* Main dot marker — rendered as a flat circle facing camera */}
      <mesh ref={markerRef} renderOrder={2}>
        <circleGeometry args={[dotRadius, 24]} />
        <meshBasicMaterial
          color={dotColor}
          transparent
          opacity={vis * pulse}
          depthWrite={false}
        />
      </mesh>

      {/* Hover glow ring */}
      {hovered && !isSelected && (
        <mesh renderOrder={1} ref={(m) => m && markerRef.current && m.lookAt(m.parent!.localToWorld(new THREE.Vector3(0, 0, 1)))}>
          <ringGeometry args={[dotRadius + 0.006, dotRadius + 0.018, 24]} />
          <meshBasicMaterial color="#e8601f" transparent opacity={vis * 0.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Selected ring */}
      {isSelected && (
        <mesh renderOrder={1}>
          <ringGeometry args={[dotRadius + 0.008, dotRadius + 0.024, 24]} />
          <meshBasicMaterial color="#f6c944" transparent opacity={vis * 0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Label chip — only on hover or selected */}
      {showLabel && (
        <Html
          center
          distanceFactor={4.2}
          style={{
            pointerEvents: "auto",
            transform: "translateY(-20px)",
            opacity: Math.min(vis, 1),
            transition: "opacity 0.15s ease-out",
          }}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
            onMouseEnter={() => {
              setHovered(true);
              document.body.style.cursor = "pointer";
            }}
            onMouseLeave={() => {
              setHovered(false);
              document.body.style.cursor = "auto";
            }}
            className="flex items-center gap-1 rounded-full whitespace-nowrap select-none outline-none focus:outline-none"
            style={{
              padding: isSelected ? "3px 10px" : "3px 9px",
              fontSize: "10px",
              fontFamily: "'Fredoka', sans-serif",
              fontWeight: isSelected ? 700 : 600,
              letterSpacing: "0.01em",
              background: isSelected
                ? "hsl(5, 85%, 50%)"
                : "hsla(0, 0%, 100%, 0.95)",
              color: isSelected ? "white" : "hsl(220, 25%, 25%)",
              border: `1px solid ${
                isSelected ? "hsl(5, 85%, 42%)" : "hsla(199, 20%, 78%, 0.5)"
              }`,
              boxShadow: isSelected
                ? "0 2px 10px hsla(5, 85%, 50%, 0.3)"
                : "0 2px 8px hsla(220, 30%, 15%, 0.1)",
              transition: "all 0.15s ease-out",
            }}
          >
            <span style={{ fontSize: "10px", lineHeight: 1 }}>{city.flag}</span>
            <span>{city.name}</span>
          </button>
        </Html>
      )}

      {/* Invisible hit area — slightly larger sphere for easy clicking */}
      <mesh {...pointerHandlers} visible={false}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
