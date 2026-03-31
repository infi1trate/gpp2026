import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import CityMarker from "./CityMarker";
import { globeCities, GlobeCity } from "./globeData";

interface StylizedGlobeProps {
  onSelectCity: (city: GlobeCity) => void;
  isDragging: boolean;
}

// Simple procedural continent shapes using noise-like displacement
function createGlobeGeometry() {
  const geo = new THREE.IcosahedronGeometry(1.98, 5);
  return geo;
}

const GLOBE_RADIUS = 1.98;

// Simplified continent outlines as colored patches
// We'll use a custom shader for the flat illustrated look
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
  
  // Simple pseudo-random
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
    // Convert position to spherical coords for continent generation
    vec3 n = normalize(vPosition);
    float lat = asin(n.y);
    float lng = atan(n.z, n.x);
    
    // Generate continental shapes
    vec2 uv = vec2(lng * 1.5, lat * 2.0);
    float continent = fbm(uv * 2.5 + vec2(1.0, 0.5));
    continent += fbm(uv * 1.2 + vec2(3.0, 1.5)) * 0.4;
    
    // Pastel ocean: soft sky blue
    vec3 ocean = vec3(0.65, 0.84, 0.92);
    // Pastel land: soft sage green
    vec3 land = vec3(0.72, 0.87, 0.68);
    // Sandy areas
    vec3 sand = vec3(0.92, 0.88, 0.73);
    
    float landMask = smoothstep(0.48, 0.52, continent);
    float sandMask = smoothstep(0.58, 0.62, continent);
    
    vec3 color = mix(ocean, land, landMask);
    color = mix(color, sand, sandMask * 0.3);
    
    // Subtle fresnel rim light
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
    color += vec3(0.85, 0.92, 0.98) * fresnel * 0.35;
    
    // Soft flat shading — gentle lighting from upper-right
    float light = dot(vNormal, normalize(vec3(0.5, 0.8, 1.0))) * 0.3 + 0.7;
    color *= light;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

const StylizedGlobe = ({ onSelectCity, isDragging }: StylizedGlobeProps) => {
  const groupRef = useRef<THREE.Group>(null!);
  const globeGeo = useMemo(createGlobeGeometry, []);

  const shaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: globeVertexShader,
        fragmentShader: globeFragmentShader,
      }),
    []
  );

  // Slow idle rotation
  useFrame((_, delta) => {
    if (groupRef.current && !isDragging) {
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Globe sphere */}
      <mesh geometry={globeGeo} material={shaderMaterial} />

      {/* Subtle outline ring at equator */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[GLOBE_RADIUS + 0.003, 0.004, 8, 64]} />
        <meshBasicMaterial color="#b8d4e3" transparent opacity={0.3} />
      </mesh>

      {/* Atmosphere glow ring */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.06, 32, 32]} />
        <meshBasicMaterial
          color="#c5e4f3"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>

      {/* City markers */}
      {globeCities.map((city) => (
        <CityMarker
          key={city.name}
          city={city}
          radius={GLOBE_RADIUS}
          onSelect={onSelectCity}
          globeRef={groupRef}
        />
      ))}
    </group>
  );
};

export default StylizedGlobe;
