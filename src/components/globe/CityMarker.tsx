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
  const visRef = useRef(0);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.02), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;
  const hasPhotos = city.photos.length > 0;

  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!groupRef.current) return;

    // Visibility check
    groupRef.current.getWorldPosition(_worldPos);
    state.camera.getWorldPosition(_camPos);
    const markerDir = _worldPos.clone().normalize();
    const camDir = _camPos.clone().normalize();
    const dot = markerDir.dot(camDir);

    // Binary-ish visibility with small fade zone
    const targetVis = dot > 0.2 ? 1 : dot > 0.05 ? (dot - 0.05) / 0.15 : 0;
    visRef.current += (targetVis - visRef.current) * 0.25;

    // Billboard: face the camera
    groupRef.current.quaternion.copy(state.camera.quaternion);
  });

  const vis = visRef.current;
  if (vis < 0.01) return <group position={pos}><group ref={groupRef} /></group>;

  const showLabel = (hovered || isSelected) && vis > 0.4;

  // Sizing: photo cities are larger
  const dotRadius = hasPhotos ? 0.026 : 0.017;
  const strokeWidth = hasPhotos ? 0.005 : 0.004;

  // Solid colors — no transparency on the fill
  const fillColor = isSelected
    ? "#f6c944"
    : hovered
    ? "#e85a20"
    : hasPhotos
    ? "#d94f00"
    : "#b08050";

  const strokeColor = isSelected
    ? "#c9a020"
    : hovered
    ? "#c04010"
    : hasPhotos
    ? "#a03800"
    : "#8a6035";

  const handleClick = (e?: any) => {
    if (e?.stopPropagation) e.stopPropagation();
    onSelect(city);
  };

  const pointerHandlers = {
    onPointerOver: (e: any) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "auto";
    },
    onClick: (e: any) => handleClick(e),
  };

  return (
    <group position={pos}>
      <group ref={groupRef}>
        {/* Solid stroke ring */}
        <mesh renderOrder={1}>
          <ringGeometry args={[dotRadius, dotRadius + strokeWidth, 48]} />
          <meshBasicMaterial
            color={strokeColor}
            opacity={vis}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Solid fill circle — 48 segments for perfect roundness */}
        <mesh renderOrder={2}>
          <circleGeometry args={[dotRadius, 48]} />
          <meshBasicMaterial
            color={fillColor}
            opacity={vis}
            transparent
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Hover/selected outer ring */}
        {(hovered || isSelected) && (
          <mesh renderOrder={0}>
            <ringGeometry args={[dotRadius + strokeWidth + 0.004, dotRadius + strokeWidth + 0.012, 48]} />
            <meshBasicMaterial
              color={isSelected ? "#f6c944" : "#e85a20"}
              opacity={vis * 0.5}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Label chip */}
      {showLabel && (
        <Html
          center
          distanceFactor={4.2}
          style={{
            pointerEvents: "auto",
            transform: "translateY(-22px)",
            opacity: Math.min(vis, 1),
            transition: "opacity 0.12s ease-out",
          }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); handleClick(); }}
            onMouseEnter={() => { setHovered(true); document.body.style.cursor = "pointer"; }}
            onMouseLeave={() => { setHovered(false); document.body.style.cursor = "auto"; }}
            className="flex items-center gap-1 rounded-full whitespace-nowrap select-none outline-none"
            style={{
              padding: "3px 10px",
              fontSize: "10px",
              fontFamily: "'Fredoka', sans-serif",
              fontWeight: isSelected ? 700 : 600,
              letterSpacing: "0.01em",
              background: isSelected ? "hsl(5, 85%, 50%)" : "hsla(0, 0%, 100%, 0.97)",
              color: isSelected ? "white" : "hsl(220, 25%, 25%)",
              border: `1.5px solid ${isSelected ? "hsl(5, 85%, 42%)" : "hsla(220, 20%, 70%, 0.6)"}`,
              boxShadow: isSelected
                ? "0 2px 10px hsla(5, 85%, 50%, 0.35)"
                : "0 2px 8px hsla(220, 30%, 15%, 0.12)",
              transition: "all 0.12s ease-out",
            }}
          >
            <span style={{ fontSize: "10px", lineHeight: 1 }}>{city.flag}</span>
            <span>{city.name}</span>
          </button>
        </Html>
      )}

      {/* Invisible hit area — larger for easy targeting */}
      <mesh {...pointerHandlers} visible={false}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
