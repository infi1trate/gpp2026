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

    // Cel-shaded lighting — 3 steps for flat poster feel
    float rawLight = dot(vNormal, normalize(vec3(0.4, 0.9, 0.8)));
    float light;
    if (rawLight > 0.25) {
      light = 1.0;
    } else if (rawLight > -0.05) {
      light = 0.91;
    } else {
      light = 0.80;
    }
    color *= light;

    // Rim glow — sky-tone edge
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.8);
    color = mix(color, vec3(0.80, 0.92, 0.98), fresnel * 0.30);

    // Edge darkening for illustrated contour
    float edge = 1.0 - pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 5.0);
    color *= 0.94 + edge * 0.06;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const OUTLINE_SCALE = 1.02;

const StylizedGlobe = ({ onSelectCity, selectedSlug, isDragging }: StylizedGlobeProps) => {
  const groupRef = useRef<THREE.Group>(null!);
  const rotationSpeed = useRef(0.05);

  const globeGeo = useMemo(() => new THREE.SphereGeometry(GLOBE_RADIUS, 64, 48), []);
  const earthTexture = useMemo(() => createEarthTexture(), []);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: globeVertexShader,
        fragmentShader: globeFragmentShader,
        uniforms: { earthMap: { value: earthTexture } },
      }),
    [earthTexture]
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    // Smoother easing — slower interpolation for premium feel
    const targetSpeed = isDragging ? 0 : 0.05;
    rotationSpeed.current += (targetSpeed - rotationSpeed.current) * 0.025;
    groupRef.current.rotation.y += delta * rotationSpeed.current;
  });

  return (
    <group ref={groupRef}>
      {/* Outline shell */}
      <mesh scale={[OUTLINE_SCALE, OUTLINE_SCALE, OUTLINE_SCALE]}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 48]} />
        <meshBasicMaterial color="#85b8ce" side={THREE.BackSide} />
      </mesh>

      {/* Globe surface */}
      <mesh geometry={globeGeo} material={shaderMaterial} />

      {/* Latitude lines */}
      {[-0.55, -0.27, 0, 0.27, 0.55].map((yOffset) => {
        const r = Math.sqrt(1 - yOffset * yOffset) * GLOBE_RADIUS;
        return (
          <mesh key={yOffset} position={[0, yOffset * GLOBE_RADIUS, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.0015, 4, 64]} />
            <meshBasicMaterial color="#a0c8d8" transparent opacity={0.10} />
          </mesh>
        );
      })}

      {/* Atmosphere halo */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.18, 48, 48]} />
        <meshBasicMaterial color="#c4dfef" transparent opacity={0.08} side={THREE.BackSide} />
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
