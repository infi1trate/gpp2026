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

  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camDir = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  const _lookTarget = useMemo(() => new THREE.Vector3(0, 0, 5), []);
  const _up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const _mat = useMemo(() => new THREE.Matrix4(), []);
  const _quat = useMemo(() => new THREE.Quaternion(), []);

  useFrame(() => {
    if (!groupRef.current || !globeRef.current) return;

    groupRef.current.getWorldPosition(_worldPos);
    const dot = _worldPos.clone().normalize().dot(_camDir);

    // Smooth visibility with gentle fade
    const targetVis = dot > 0.2 ? 1 : dot > 0.05 ? (dot - 0.05) / 0.15 : 0;
    visRef.current += (targetVis - visRef.current) * 0.12;

    // Billboard facing camera
    if (dot > 0.02) {
      groupRef.current.quaternion.copy(
        _quat.setFromRotationMatrix(_mat.lookAt(_worldPos, _lookTarget, _up))
      );
    }
  });

  const vis = visRef.current;
  const showLabel = vis > 0.25;

  const handleClick = (e?: React.MouseEvent | THREE.Event) => {
    if (e && 'stopPropagation' in e) (e as any).stopPropagation();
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
    <group position={pos} ref={groupRef}>
      {/* Dot anchor */}
      <mesh renderOrder={2}>
        <circleGeometry args={[0.016, 12]} />
        <meshBasicMaterial
          color={isSelected ? "#f6c944" : hovered ? "#e8601f" : "#d94f00"}
          transparent
          opacity={vis * 0.9}
          depthWrite={false}
        />
      </mesh>

      {/* Selected glow */}
      {isSelected && (
        <mesh renderOrder={1}>
          <ringGeometry args={[0.022, 0.035, 16]} />
          <meshBasicMaterial color="#f6c944" transparent opacity={vis * 0.45} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* City label chip */}
      {showLabel && (
        <Html
          center
          distanceFactor={4.2}
          style={{
            pointerEvents: "auto",
            transform: "translateY(-16px)",
            opacity: Math.min(vis, 1),
            transition: "opacity 0.2s ease-out",
          }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); handleClick(); }}
            onMouseEnter={() => { setHovered(true); document.body.style.cursor = "pointer"; }}
            onMouseLeave={() => { setHovered(false); document.body.style.cursor = "auto"; }}
            className="flex items-center gap-1 rounded-full whitespace-nowrap select-none outline-none focus:outline-none"
            style={{
              padding: isSelected ? "3px 10px" : hovered ? "3px 9px" : "2px 7px",
              fontSize: isSelected ? "11px" : "10px",
              fontFamily: "'Fredoka', sans-serif",
              fontWeight: isSelected ? 700 : hovered ? 600 : 500,
              letterSpacing: "0.01em",
              background: isSelected
                ? "hsl(5, 85%, 50%)"
                : hovered
                  ? "hsla(0, 0%, 100%, 0.97)"
                  : "hsla(0, 0%, 100%, 0.85)",
              color: isSelected
                ? "white"
                : hovered
                  ? "hsl(5, 75%, 42%)"
                  : "hsl(220, 25%, 25%)",
              border: `1px solid ${
                isSelected
                  ? "hsl(5, 85%, 42%)"
                  : hovered
                    ? "hsl(5, 70%, 70%)"
                    : "hsla(199, 20%, 78%, 0.4)"
              }`,
              boxShadow: isSelected
                ? "0 2px 10px hsla(5, 85%, 50%, 0.3)"
                : hovered
                  ? "0 2px 8px hsla(220, 30%, 15%, 0.12)"
                  : "0 1px 3px hsla(220, 30%, 15%, 0.06)",
              transform: isSelected ? "scale(1.1)" : hovered ? "scale(1.06)" : "scale(1)",
              transition: "all 0.18s cubic-bezier(0.34, 1.4, 0.64, 1)",
            }}
          >
            <span style={{ fontSize: isSelected || hovered ? "11px" : "9px", lineHeight: 1 }}>
              {city.flag}
            </span>
            <span>{city.name}</span>
          </button>
        </Html>
      )}

      {/* Invisible hit area */}
      <mesh {...pointerHandlers} visible={false}>
        <sphereGeometry args={[0.065, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
