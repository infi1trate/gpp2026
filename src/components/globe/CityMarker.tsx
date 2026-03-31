import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlobeCity, latLngToVector3 } from "./globeData";

interface CityMarkerProps {
  city: GlobeCity;
  radius: number;
  onSelect: (city: GlobeCity) => void;
  globeRef: React.RefObject<THREE.Group>;
}

const CityMarker = ({ city, radius, onSelect, globeRef }: CityMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const meshRef = useRef<THREE.Mesh>(null);
  const pos = latLngToVector3(city.lat, city.lng, radius + 0.02);

  // Hide markers on back side of globe
  useFrame(() => {
    if (!meshRef.current || !globeRef.current) return;
    const worldPos = new THREE.Vector3();
    meshRef.current.getWorldPosition(worldPos);
    const cameraDir = new THREE.Vector3(0, 0, 5).normalize();
    const markerDir = worldPos.clone().normalize();
    setVisible(markerDir.dot(cameraDir) > 0.15);
  });

  return (
    <group position={pos}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = "auto"; }}
        onClick={(e) => { e.stopPropagation(); onSelect(city); }}
      >
        <sphereGeometry args={[hovered ? 0.045 : 0.032, 8, 8]} />
        <meshBasicMaterial
          color={hovered ? "#e53e3e" : "#c0392b"}
          transparent
          opacity={visible ? 1 : 0}
        />
      </mesh>
      {/* Pulse ring */}
      {visible && (
        <mesh rotation={[0, 0, 0]}>
          <ringGeometry args={[0.04, 0.06, 16]} />
          <meshBasicMaterial
            color="#e53e3e"
            transparent
            opacity={hovered ? 0.6 : 0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      {/* Tooltip */}
      {hovered && visible && (
        <Html
          center
          distanceFactor={4}
          style={{ pointerEvents: "none", transform: "translateY(-28px)" }}
        >
          <div className="bg-card/95 backdrop-blur-sm text-card-foreground px-3 py-1.5 rounded-full text-xs font-display font-bold shadow-lg whitespace-nowrap border border-border">
            {city.flag} {city.name}
          </div>
        </Html>
      )}
    </group>
  );
};

export default CityMarker;
