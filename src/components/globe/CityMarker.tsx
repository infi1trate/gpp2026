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
  const pulseRef = useRef(0);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.02), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;
  const hasPhotos = city.photos.length > 0;

  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _camDir = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  const _lookTarget = useMemo(() => new THREE.Vector3(0, 0, 5), []);
  const _up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const _mat = useMemo(() => new THREE.Matrix4(), []);
  const _quat = useMemo(() => new THREE.Quaternion(), []);

  useFrame((_, delta) => {
    if (!groupRef.current || !globeRef.current) return;

    groupRef.current.getWorldPosition(_worldPos);
    const dot = _worldPos.clone().normalize().dot(_camDir);

    const targetVis = dot > 0.2 ? 1 : dot > 0.05 ? (dot - 0.05) / 0.15 : 0;
    visRef.current += (targetVis - visRef.current) * 0.12;
    pulseRef.current += delta;

    if (dot > 0.02) {
      groupRef.current.quaternion.copy(
        _quat.setFromRotationMatrix(_mat.lookAt(_worldPos, _lookTarget, _up))
      );
    }
  });

  const vis = visRef.current;
  const showLabel = (hovered || isSelected) && vis > 0.3;

  // Dot sizing: cities with photos get a slightly larger dot
  const dotRadius = hasPhotos ? 0.02 : 0.014;
  const dotColor = isSelected ? "#f6c944" : hovered ? "#e8601f" : hasPhotos ? "#d94f00" : "#b87a50";

  // Subtle pulse for photo cities
  const pulse = hasPhotos ? 0.8 + Math.sin(pulseRef.current * 2.5) * 0.2 : 1;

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
      {/* Dot marker */}
      <mesh renderOrder={2}>
        <circleGeometry args={[dotRadius, 16]} />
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
          <ringGeometry args={[dotRadius + 0.006, dotRadius + 0.016, 16]} />
          <meshBasicMaterial color="#e8601f" transparent opacity={vis * 0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Selected ring */}
      {isSelected && (
        <mesh renderOrder={1}>
          <ringGeometry args={[dotRadius + 0.008, dotRadius + 0.022, 16]} />
          <meshBasicMaterial color="#f6c944" transparent opacity={vis * 0.5} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Label chip — only on hover or selected */}
      {showLabel && (
        <Html
          center
          distanceFactor={4.2}
          style={{
            pointerEvents: "auto",
            transform: "translateY(-18px)",
            opacity: Math.min(vis, 1),
            transition: "opacity 0.15s ease-out",
          }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); handleClick(); }}
            onMouseEnter={() => { setHovered(true); document.body.style.cursor = "pointer"; }}
            onMouseLeave={() => { setHovered(false); document.body.style.cursor = "auto"; }}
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
              color: isSelected
                ? "white"
                : "hsl(220, 25%, 25%)",
              border: `1px solid ${
                isSelected
                  ? "hsl(5, 85%, 42%)"
                  : "hsla(199, 20%, 78%, 0.5)"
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
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
