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
  const pulseRef = useRef<THREE.Mesh>(null);
  const visibilityRef = useRef(1);
  const scaleRef = useRef(1);
  const pos = useMemo(() => latLngToVector3(city.lat, city.lng, radius + 0.02), [city.lat, city.lng, radius]);
  const isSelected = selectedSlug === city.slug;

  // Reusable vectors to avoid GC pressure
  const _worldPos = useMemo(() => new THREE.Vector3(), []);
  const _lookTarget = useMemo(() => new THREE.Vector3(0, 0, 5), []);
  const _up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const _mat = useMemo(() => new THREE.Matrix4(), []);
  const _quat = useMemo(() => new THREE.Quaternion(), []);

  useFrame(({ clock }) => {
    if (!groupRef.current || !globeRef.current) return;

    groupRef.current.getWorldPosition(_worldPos);
    const dot = _worldPos.clone().normalize().dot(new THREE.Vector3(0, 0, 1));

    // Smooth visibility fade
    const targetVis = dot > 0.1 ? 1 : 0;
    visibilityRef.current += (targetVis - visibilityRef.current) * 0.08;

    // Smooth scale transitions
    const targetScale = isSelected ? 1.5 : hovered ? 1.25 : 1;
    scaleRef.current += (targetScale - scaleRef.current) * 0.1;

    // Billboard facing camera
    if (dot > 0.03) {
      groupRef.current.quaternion.copy(
        _quat.setFromRotationMatrix(_mat.lookAt(_worldPos, _lookTarget, _up))
      );
    }

    // Gentle pulse
    if (pulseRef.current) {
      const t = clock.getElapsedTime();
      const pulse = 1 + Math.sin(t * 1.2 + city.lat * 0.06) * 0.12;
      pulseRef.current.scale.setScalar(pulse);
    }
  });

  const opacity = visibilityRef.current;
  const scale = scaleRef.current;

  const dotColor = isSelected ? "#d94f00" : hovered ? "#e8601f" : "#d94f00";
  const ringColor = isSelected ? "#f6c944" : "#d94f00";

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
    onClick: (e: THREE.Event) => {
      (e as any).stopPropagation();
      onSelect(city);
    },
  };

  return (
    <group position={pos} ref={groupRef}>
      {/* Outer pulse ring */}
      <mesh ref={pulseRef} renderOrder={1}>
        <ringGeometry args={[0.028, 0.036, 16]} />
        <meshBasicMaterial
          color={ringColor}
          transparent
          opacity={opacity * (isSelected ? 0.5 : hovered ? 0.3 : 0.1)}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Main dot */}
      <mesh scale={[scale, scale, 1]} renderOrder={2} {...pointerHandlers}>
        <circleGeometry args={[0.02, 12]} />
        <meshBasicMaterial color={dotColor} transparent opacity={opacity} depthWrite={false} />
      </mesh>

      {/* Inner highlight — pizza yellow */}
      <mesh scale={[scale * 0.4, scale * 0.4, 1]} renderOrder={3}>
        <circleGeometry args={[0.02, 10]} />
        <meshBasicMaterial
          color="#f6c944"
          transparent
          opacity={opacity * (hovered || isSelected ? 1 : 0.7)}
          depthWrite={false}
        />
      </mesh>

      {/* Selected glow ring */}
      {isSelected && (
        <mesh renderOrder={0}>
          <ringGeometry args={[0.038, 0.052, 20]} />
          <meshBasicMaterial color="#f6c944" transparent opacity={opacity * 0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Tooltip */}
      {(hovered || isSelected) && opacity > 0.35 && (
        <Html
          center
          distanceFactor={4}
          style={{
            pointerEvents: "none",
            transform: "translateY(-26px)",
          }}
        >
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full font-display font-bold text-[10px] whitespace-nowrap select-none"
            style={{
              background: isSelected ? "hsl(5, 85%, 50%)" : "hsla(0, 0%, 100%, 0.95)",
              color: isSelected ? "white" : "hsl(220, 30%, 15%)",
              border: `1px solid ${isSelected ? "hsl(5, 85%, 42%)" : "hsl(199, 30%, 82%)"}`,
              boxShadow: "0 2px 8px hsla(220, 30%, 15%, 0.1)",
              transition: "background 0.2s, border-color 0.2s",
            }}
          >
            <span className="text-[10px]">{city.flag}</span>
            <span>{city.name}</span>
          </div>
        </Html>
      )}

      {/* Invisible hit area — larger for easier clicking */}
      <mesh {...pointerHandlers} visible={false}>
        <sphereGeometry args={[0.065, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
};

export default CityMarker;
