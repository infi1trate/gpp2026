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
  const groupRef = useRef<THREE.Group>(null);
  const visRef = useRef(1);
  const pulseRef = useRef(Math.random() * Math.PI * 2); // random phase offset
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.018), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;
  const hasPhotos = city.photos.length > 0;

  // Reusable vectors to avoid GC
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Get marker world position and camera world position
    groupRef.current.getWorldPosition(_worldPos);
    state.camera.getWorldPosition(_camPos);

    // Visibility: dot product of marker direction vs camera direction (both from origin)
    const markerDir = _worldPos.clone().normalize();
    const camDir = _camPos.clone().normalize();
    const dot = markerDir.dot(camDir);

    // Front-facing threshold — generous to show markers reliably
    const targetVis = dot > 0.18 ? 1 : dot > 0.02 ? (dot - 0.02) / 0.16 : 0;
    visRef.current += (targetVis - visRef.current) * 0.18;

    pulseRef.current += delta;

    // Billboard: make the group face the camera by copying camera quaternion
    // This ensures circles remain perfect regardless of globe rotation
    groupRef.current.quaternion.copy(state.camera.quaternion);
  });

  const vis = visRef.current;
  const showLabel = (hovered || isSelected) && vis > 0.35;

  // Dot sizing: cities with photos get a larger dot
  const dotRadius = hasPhotos ? 0.024 : 0.016;

  const dotColor = isSelected
    ? "#f6c944"
    : hovered
    ? "#e8601f"
    : hasPhotos
    ? "#d94f00"
    : "#c49a6c";

  // Subtle pulse for photo cities only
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
      {/* Billboarded group — quaternion set to camera quaternion each frame */}
      <group ref={groupRef}>
        {/* Dot marker — 32 segments for a perfect circle */}
        <mesh renderOrder={2}>
          <circleGeometry args={[dotRadius, 32]} />
          <meshBasicMaterial
            color={dotColor}
            transparent
            opacity={vis * pulse}
            depthWrite={false}
          />
        </mesh>

        {/* Hover glow ring */}
        {hovered && !isSelected && (
          <mesh renderOrder={1}>
            <ringGeometry args={[dotRadius + 0.006, dotRadius + 0.02, 32]} />
            <meshBasicMaterial
              color="#e8601f"
              transparent
              opacity={vis * 0.4}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Selected ring */}
        {isSelected && (
          <mesh renderOrder={1}>
            <ringGeometry args={[dotRadius + 0.008, dotRadius + 0.026, 32]} />
            <meshBasicMaterial
              color="#f6c944"
              transparent
              opacity={vis * 0.55}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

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

      {/* Invisible hit area */}
      <mesh {...pointerHandlers} visible={false}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
