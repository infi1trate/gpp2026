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

function createPizzaSliceGeo() {
  const shape = new THREE.Shape();
  const r = 0.032;
  shape.moveTo(0, r * 1.3);
  shape.lineTo(-r * 0.8, -r * 0.5);
  shape.quadraticCurveTo(-r * 0.6, -r * 0.9, 0, -r * 0.7);
  shape.quadraticCurveTo(r * 0.6, -r * 0.9, r * 0.8, -r * 0.5);
  shape.lineTo(0, r * 1.3);
  return new THREE.ShapeGeometry(shape);
}

const CityMarker = ({ city, radius, onSelect, selectedSlug, globeRef }: CityMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const visibilityRef = useRef(1); // smooth opacity transition
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.015), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;
  const sliceGeo = useMemo(createPizzaSliceGeo, []);

  useFrame(({ clock }) => {
    if (!groupRef.current || !globeRef.current) return;

    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const camDir = new THREE.Vector3(0, 0, 1);
    const dot = worldPos.clone().normalize().dot(camDir);

    // Smooth visibility fade instead of hard cut
    const targetOpacity = dot > 0.1 ? 1 : 0;
    visibilityRef.current += (targetOpacity - visibilityRef.current) * 0.1;

    // Billboard
    if (dot > 0.05) {
      groupRef.current.quaternion.copy(
        new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().lookAt(worldPos, new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 1, 0))
        )
      );
    }

    // Gentle pulse
    if (pulseRef.current) {
      const t = clock.getElapsedTime();
      const pulse = 1 + Math.sin(t * 1.8 + city.lat * 0.05) * 0.2;
      pulseRef.current.scale.setScalar(pulse);
    }
  });

  const opacity = visibilityRef.current;
  const markerColor = isSelected ? "#e53e3e" : hovered ? "#f56565" : "#d94f00";
  const markerScale = isSelected ? 1.3 : hovered ? 1.15 : 1;

  return (
    <group position={pos} ref={groupRef}>
      {/* Pulse ring */}
      <mesh ref={pulseRef} renderOrder={1}>
        <ringGeometry args={[0.036, 0.046, 16]} />
        <meshBasicMaterial
          color={isSelected ? "#e53e3e" : "#d94f00"}
          transparent
          opacity={opacity * (isSelected ? 0.4 : hovered ? 0.3 : 0.1)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Pizza-slice marker */}
      <mesh
        geometry={sliceGeo}
        scale={[markerScale, markerScale, 1]}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = "auto"; }}
        onClick={(e) => { e.stopPropagation(); onSelect(city); }}
        renderOrder={2}
      >
        <meshBasicMaterial color={markerColor} transparent opacity={opacity} depthWrite={false} />
      </mesh>

      {/* Yellow accent dot */}
      <mesh scale={[0.55, 0.55, 1]} renderOrder={3}>
        <circleGeometry args={[0.012, 8]} />
        <meshBasicMaterial
          color="#f6c944"
          transparent
          opacity={opacity * (hovered || isSelected ? 1 : 0.8)}
          depthWrite={false}
        />
      </mesh>

      {/* Selected glow */}
      {isSelected && (
        <mesh renderOrder={0}>
          <ringGeometry args={[0.048, 0.065, 20]} />
          <meshBasicMaterial color="#f6c944" transparent opacity={opacity * 0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Tooltip */}
      {(hovered || isSelected) && opacity > 0.5 && (
        <Html
          center
          distanceFactor={4}
          style={{
            pointerEvents: "none",
            transform: "translateY(-30px)",
            transition: "opacity 0.25s ease, transform 0.25s ease",
          }}
        >
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-display font-bold text-xs whitespace-nowrap border"
            style={{
              background: isSelected ? "hsl(5, 85%, 50%)" : "hsla(0, 0%, 100%, 0.92)",
              color: isSelected ? "white" : "hsl(220, 30%, 15%)",
              borderColor: isSelected ? "hsl(5, 85%, 40%)" : "hsl(199, 30%, 75%)",
              backdropFilter: "blur(8px)",
              boxShadow: "0 3px 12px hsla(220, 30%, 15%, 0.1)",
            }}
          >
            <span className="text-sm">{city.flag}</span>
            <span>{city.name}</span>
            {isSelected && <span className="text-[10px] opacity-80">🍕</span>}
          </div>
        </Html>
      )}

      {/* Invisible hit area */}
      <mesh
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = "auto"; }}
        onClick={(e) => { e.stopPropagation(); onSelect(city); }}
        visible={false}
      >
        <sphereGeometry args={[0.065, 6, 6]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
