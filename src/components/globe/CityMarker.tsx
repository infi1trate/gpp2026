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

// Small circle with a flat pizza-yellow fill — graphic badge style
const CityMarker = ({ city, radius, onSelect, selectedSlug, globeRef }: CityMarkerProps) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const visibilityRef = useRef(1);
  const scaleRef = useRef(1);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.018), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;

  useFrame(({ clock }) => {
    if (!groupRef.current || !globeRef.current) return;

    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const dot = worldPos.clone().normalize().dot(new THREE.Vector3(0, 0, 1));

    // Smooth fade
    const targetOpacity = dot > 0.12 ? 1 : 0;
    visibilityRef.current += (targetOpacity - visibilityRef.current) * 0.12;

    // Smooth scale
    const targetScale = isSelected ? 1.4 : hovered ? 1.2 : 1;
    scaleRef.current += (targetScale - scaleRef.current) * 0.15;

    // Billboard
    if (dot > 0.05) {
      groupRef.current.quaternion.copy(
        new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().lookAt(worldPos, new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 1, 0))
        )
      );
    }

    // Gentle breathing pulse
    if (pulseRef.current) {
      const t = clock.getElapsedTime();
      const pulse = 1 + Math.sin(t * 1.5 + city.lat * 0.08) * 0.15;
      pulseRef.current.scale.setScalar(pulse);
    }
  });

  const opacity = visibilityRef.current;
  const scale = scaleRef.current;

  // Flat badge colors using site palette values
  const dotColor = isSelected ? "#d94f00" : hovered ? "#e85d26" : "#d94f00";
  const ringColor = isSelected ? "#f6c944" : "#d94f00";

  const pointerHandlers = {
    onPointerOver: (e: THREE.Event) => { (e as any).stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; },
    onPointerOut: () => { setHovered(false); document.body.style.cursor = "auto"; },
    onClick: (e: THREE.Event) => { (e as any).stopPropagation(); onSelect(city); },
  };

  return (
    <group position={pos} ref={groupRef}>
      {/* Outer pulse ring */}
      <mesh ref={pulseRef} renderOrder={1}>
        <ringGeometry args={[0.03, 0.038, 12]} />
        <meshBasicMaterial
          color={ringColor}
          transparent
          opacity={opacity * (isSelected ? 0.5 : hovered ? 0.35 : 0.12)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Main dot — flat filled circle */}
      <mesh scale={[scale, scale, 1]} renderOrder={2} {...pointerHandlers}>
        <circleGeometry args={[0.022, 10]} />
        <meshBasicMaterial color={dotColor} transparent opacity={opacity} depthWrite={false} />
      </mesh>

      {/* Inner highlight — pizza yellow center */}
      <mesh scale={[scale * 0.45, scale * 0.45, 1]} renderOrder={3}>
        <circleGeometry args={[0.022, 8]} />
        <meshBasicMaterial
          color="#f6c944"
          transparent
          opacity={opacity * (hovered || isSelected ? 1 : 0.75)}
          depthWrite={false}
        />
      </mesh>

      {/* Selected ring */}
      {isSelected && (
        <mesh renderOrder={0}>
          <ringGeometry args={[0.04, 0.055, 16]} />
          <meshBasicMaterial color="#f6c944" transparent opacity={opacity * 0.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Tooltip label */}
      {(hovered || isSelected) && opacity > 0.4 && (
        <Html
          center
          distanceFactor={4}
          style={{
            pointerEvents: "none",
            transform: "translateY(-28px)",
            transition: "opacity 0.2s ease",
          }}
        >
          <div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full font-display font-bold text-[11px] whitespace-nowrap"
            style={{
              background: isSelected ? "hsl(5, 85%, 50%)" : "hsla(0, 0%, 100%, 0.94)",
              color: isSelected ? "white" : "hsl(220, 30%, 15%)",
              border: `1.5px solid ${isSelected ? "hsl(5, 85%, 42%)" : "hsl(199, 30%, 80%)"}`,
              boxShadow: "0 2px 10px hsla(220, 30%, 15%, 0.08)",
            }}
          >
            <span className="text-xs">{city.flag}</span>
            <span>{city.name}</span>
          </div>
        </Html>
      )}

      {/* Invisible hit area */}
      <mesh {...pointerHandlers} visible={false}>
        <sphereGeometry args={[0.06, 6, 6]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
