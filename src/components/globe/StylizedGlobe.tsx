import { useRef, useMemo, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import CityMarker from "./CityMarker";
import { globeCities, GlobeCity } from "./globeData";

interface StylizedGlobeProps {
  onSelectCity: (city: GlobeCity) => void;
  selectedSlug: string | null;
  isDragging: boolean;
}

function createGlobeGeometry() {
  return new THREE.IcosahedronGeometry(1.98, 5);
}

const GLOBE_RADIUS = 1.98;

const globeVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const globeFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }
  
  void main() {
    vec3 n = normalize(vPosition);
    float lat = asin(n.y);
    float lng = atan(n.z, n.x);
    
    vec2 uv = vec2(lng * 1.5, lat * 2.0);
    float continent = fbm(uv * 2.5 + vec2(1.0, 0.5));
    continent += fbm(uv * 1.2 + vec2(3.0, 1.5)) * 0.4;
    
    vec3 ocean = vec3(0.65, 0.84, 0.92);
    vec3 land = vec3(0.72, 0.87, 0.68);
    vec3 sand = vec3(0.92, 0.88, 0.73);
    
    float landMask = smoothstep(0.48, 0.52, continent);
    float sandMask = smoothstep(0.58, 0.62, continent);
    
    vec3 color = mix(ocean, land, landMask);
    color = mix(color, sand, sandMask * 0.3);
    
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
    color += vec3(0.85, 0.92, 0.98) * fresnel * 0.35;
    
    float light = dot(vNormal, normalize(vec3(0.5, 0.8, 1.0))) * 0.3 + 0.7;
    color *= light;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

const StylizedGlobe = ({ onSelectCity, selectedSlug, isDragging }: StylizedGlobeProps) => {
  const groupRef = useRef<THREE.Group>(null!);
  const rotationSpeed = useRef(0.06);
  const globeGeo = useMemo(createGlobeGeometry, []);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: globeVertexShader,
        fragmentShader: globeFragmentShader,
      }),
    []
  );

  // Smooth idle rotation with ease-in/out when dragging starts/stops
  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetSpeed = isDragging ? 0 : 0.06;
    // Smooth interpolation for speed transitions
    rotationSpeed.current += (targetSpeed - rotationSpeed.current) * 0.04;
    groupRef.current.rotation.y += delta * rotationSpeed.current;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={globeGeo} material={shaderMaterial} />

      {/* Equator ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[GLOBE_RADIUS + 0.003, 0.003, 8, 64]} />
        <meshBasicMaterial color="#b8d4e3" transparent opacity={0.2} />
      </mesh>

      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.08, 32, 32]} />
        <meshBasicMaterial color="#d0e8f5" transparent opacity={0.06} side={THREE.BackSide} />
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
