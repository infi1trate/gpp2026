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

// Pizza-slice shaped marker geometry (flat triangle wedge)
function createPizzaSliceGeo() {
  const shape = new THREE.Shape();
  const r = 0.032;
  // Rounded triangle approximation — pizza slice
  shape.moveTo(0, r * 1.3);
  shape.lineTo(-r * 0.8, -r * 0.5);
  shape.quadraticCurveTo(-r * 0.6, -r * 0.9, 0, -r * 0.7);
  shape.quadraticCurveTo(r * 0.6, -r * 0.9, r * 0.8, -r * 0.5);
  shape.lineTo(0, r * 1.3);

  const geo = new THREE.ShapeGeometry(shape);
  return geo;
}

const CityMarker = ({ city, radius, onSelect, selectedSlug, globeRef }: CityMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const [facingCamera, setFacingCamera] = useState(true);
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.015), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;

  const sliceGeo = useMemo(createPizzaSliceGeo, []);

  // Visibility + billboard + pulse animation
  useFrame(({ clock }) => {
    if (!groupRef.current || !globeRef.current) return;

    // Check if marker faces camera
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const camDir = new THREE.Vector3(0, 0, 1);
    const markerDir = worldPos.clone().normalize();
    const dot = markerDir.dot(camDir);
    setFacingCamera(dot > 0.1);

    // Billboard: make marker always face camera
    if (dot > 0.1) {
      groupRef.current.quaternion.copy(
        new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().lookAt(worldPos, new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 1, 0))
        )
      );
    }

    // Pulse ring scale animation
    if (pulseRef.current) {
      const t = clock.getElapsedTime();
      const pulse = 1 + Math.sin(t * 2.5 + city.lat * 0.1) * 0.3;
      pulseRef.current.scale.setScalar(pulse);
    }
  });

  // Marker colors based on state
  const markerColor = isSelected ? "#e53e3e" : hovered ? "#f56565" : "#d94f00";
  const markerScale = isSelected ? 1.35 : hovered ? 1.2 : 1;
  const opacity = facingCamera ? 1 : 0;

  return (
    <group position={pos} ref={groupRef}>
      {/* Outer pulse ring — idle animation */}
      <mesh ref={pulseRef} renderOrder={1}>
        <ringGeometry args={[0.038, 0.048, 16]} />
        <meshBasicMaterial
          color={isSelected ? "#e53e3e" : "#d94f00"}
          transparent
          opacity={facingCamera ? (isSelected ? 0.5 : hovered ? 0.4 : 0.15) : 0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Core marker — pizza-slice shape */}
      <mesh
        geometry={sliceGeo}
        scale={[markerScale, markerScale, 1]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(city);
        }}
        renderOrder={2}
      >
        <meshBasicMaterial
          color={markerColor}
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>

      {/* Inner dot — crust accent */}
      <mesh scale={[0.6, 0.6, 1]} renderOrder={3}>
        <circleGeometry args={[0.012, 8]} />
        <meshBasicMaterial
          color="#f6c944"
          transparent
          opacity={facingCamera ? (hovered || isSelected ? 1 : 0.85) : 0}
          depthWrite={false}
        />
      </mesh>

      {/* Selected glow ring */}
      {isSelected && facingCamera && (
        <mesh renderOrder={0}>
          <ringGeometry args={[0.05, 0.07, 20]} />
          <meshBasicMaterial
            color="#f6c944"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Hover / selected tooltip */}
      {(hovered || isSelected) && facingCamera && (
        <Html
          center
          distanceFactor={4}
          style={{
            pointerEvents: "none",
            transform: "translateY(-32px)",
            transition: "opacity 0.2s ease",
          }}
        >
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-display font-bold text-xs shadow-lg whitespace-nowrap border"
            style={{
              background: isSelected
                ? "hsl(5, 85%, 50%)"
                : "hsla(0, 0%, 100%, 0.92)",
              color: isSelected ? "white" : "hsl(220, 30%, 15%)",
              borderColor: isSelected
                ? "hsl(5, 85%, 40%)"
                : "hsl(199, 30%, 75%)",
              backdropFilter: "blur(8px)",
            }}
          >
            <span className="text-sm">{city.flag}</span>
            <span>{city.name}</span>
            {isSelected && <span className="text-[10px] opacity-80">🍕</span>}
          </div>
        </Html>
      )}

      {/* Larger invisible hit area for easier targeting */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(city);
        }}
        visible={false}
      >
        <sphereGeometry args={[0.07, 6, 6]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
