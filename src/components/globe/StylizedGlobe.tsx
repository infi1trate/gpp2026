import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import CityMarker from "./CityMarker";
import { globeCities, GlobeCity } from "./globeData";
import { createEarthTexture } from "./earthTexture";

interface StylizedGlobeProps {
  onSelectCity: (city: GlobeCity) => void;
  selectedSlug: string | null;
  isDragging: boolean;
}

const GLOBE_RADIUS = 1.98;

// ── Flat-illustrated globe shader with texture ──
// Uses a canvas-generated Earth texture for recognizable continents
// while keeping cel-shaded lighting for the flat poster feel.
const globeVertexShader = `
  varying vec3 vNormal;
  varying vec2 vUv;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const globeFragmentShader = `
  uniform sampler2D earthMap;
  varying vec3 vNormal;
  varying vec2 vUv;

  void main() {
    vec3 color = texture2D(earthMap, vUv).rgb;

    // ── Cel-shaded lighting ──
    float rawLight = dot(vNormal, normalize(vec3(0.4, 0.9, 0.8)));
    float light;
    if (rawLight > 0.3) {
      light = 1.0;
    } else if (rawLight > -0.1) {
      light = 0.90;
    } else {
      light = 0.78;
    }
    color *= light;

    // Soft rim glow
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
    color = mix(color, vec3(0.78, 0.90, 0.96), fresnel * 0.35);

    // Subtle edge darkening for illustrated outline feel
    float edge = 1.0 - pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 6.0);
    color *= 0.93 + edge * 0.07;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const OUTLINE_SCALE = 1.025;

const StylizedGlobe = ({ onSelectCity, selectedSlug, isDragging }: StylizedGlobeProps) => {
  const groupRef = useRef<THREE.Group>(null!);
  const rotationSpeed = useRef(0.06);

  // Use a sphere with UVs instead of icosahedron for proper texture mapping
  const globeGeo = useMemo(() => new THREE.SphereGeometry(GLOBE_RADIUS, 64, 48), []);

  const earthTexture = useMemo(() => createEarthTexture(), []);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: globeVertexShader,
        fragmentShader: globeFragmentShader,
        uniforms: {
          earthMap: { value: earthTexture },
        },
      }),
    [earthTexture]
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetSpeed = isDragging ? 0 : 0.06;
    rotationSpeed.current += (targetSpeed - rotationSpeed.current) * 0.04;
    groupRef.current.rotation.y += delta * rotationSpeed.current;
  });

  return (
    <group ref={groupRef}>
      {/* Outline shell — illustrated contour edge */}
      <mesh scale={[OUTLINE_SCALE, OUTLINE_SCALE, OUTLINE_SCALE]}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 48]} />
        <meshBasicMaterial color="#7eb3c8" side={THREE.BackSide} />
      </mesh>

      {/* Globe surface */}
      <mesh geometry={globeGeo} material={shaderMaterial} />

      {/* Latitude lines — subtle graphic detail */}
      {[-0.6, -0.3, 0, 0.3, 0.6].map((yOffset) => {
        const r = Math.sqrt(1 - yOffset * yOffset) * GLOBE_RADIUS;
        return (
          <mesh key={yOffset} position={[0, yOffset * GLOBE_RADIUS, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.002, 4, 48]} />
            <meshBasicMaterial color="#a8cdd9" transparent opacity={0.12} />
          </mesh>
        );
      })}

      {/* Atmosphere halo */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.15, 32, 32]} />
        <meshBasicMaterial
          color="#c0ddef"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>

      {/* City markers */}
      {globeCities.map((city) => (
        <CityMarker
          key={city.slug}
          city={city}
          radius={GLOBE_RADIUS}
          onSelect={onSelectCity}
          selectedSlug={selectedSlug}
          globeRef={groupRef}
        />
      ))}
    </group>
  );
};

export default StylizedGlobe;
