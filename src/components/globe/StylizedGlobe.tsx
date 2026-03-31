import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import CityMarker from "./CityMarker";
import { globeCities, GlobeCity } from "./globeData";

interface StylizedGlobeProps {
  onSelectCity: (city: GlobeCity) => void;
  selectedSlug: string | null;
  isDragging: boolean;
}

const GLOBE_RADIUS = 1.98;

// Lower poly for a more illustrated, faceted feel
function createGlobeGeometry() {
  return new THREE.IcosahedronGeometry(GLOBE_RADIUS, 3);
}

// ── Flat-illustrated globe shader ──
// Designed to match PizzaDAO's pastel, poster-like palette.
// Uses stepped shading (cel-shade) instead of smooth gradients
// to keep the 3D feeling flat and graphic.
const globeVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const globeFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vWorldNormal;
  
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
    
    // Pastel palette matched to PizzaDAO sky/brand colors
    // Ocean: the site's sky-mid tone
    vec3 ocean = vec3(0.62, 0.82, 0.90);
    // Land: soft sage matching the illustrated style
    vec3 land = vec3(0.75, 0.88, 0.72);
    // Highlands: warm sand
    vec3 sand = vec3(0.93, 0.89, 0.76);
    // Ice caps
    vec3 ice = vec3(0.94, 0.96, 0.97);
    
    float landMask = smoothstep(0.46, 0.50, continent);
    float sandMask = smoothstep(0.56, 0.60, continent);
    float iceMask = smoothstep(1.1, 1.3, abs(lat) * 2.0);
    
    vec3 color = mix(ocean, land, landMask);
    color = mix(color, sand, sandMask * 0.35);
    color = mix(color, ice, iceMask * 0.5);
    
    // ── Cel-shaded lighting ──
    // Two-step shading for a flat poster feel instead of smooth PBR
    float rawLight = dot(vNormal, normalize(vec3(0.4, 0.9, 0.8)));
    // Quantize to 3 steps
    float light;
    if (rawLight > 0.3) {
      light = 1.0;
    } else if (rawLight > -0.1) {
      light = 0.88;
    } else {
      light = 0.76;
    }
    color *= light;
    
    // Soft rim — matches the site's sky-light tone
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
    color = mix(color, vec3(0.78, 0.90, 0.96), fresnel * 0.4);
    
    // Subtle edge darkening for an illustrated outline feel
    float edge = 1.0 - pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 6.0);
    color *= 0.92 + edge * 0.08;
    
    gl_FragColor = vec4(color, 1.0);
  }
`;

// Outline post-process: a slightly larger dark sphere behind the globe
const OUTLINE_SCALE = 1.025;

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

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetSpeed = isDragging ? 0 : 0.06;
    rotationSpeed.current += (targetSpeed - rotationSpeed.current) * 0.04;
    groupRef.current.rotation.y += delta * rotationSpeed.current;
  });

  return (
    <group ref={groupRef}>
      {/* Outline shell — dark edge behind globe for illustrated contour */}
      <mesh scale={[OUTLINE_SCALE, OUTLINE_SCALE, OUTLINE_SCALE]}>
        <icosahedronGeometry args={[GLOBE_RADIUS, 3]} />
        <meshBasicMaterial color="#8bb5c9" side={THREE.BackSide} />
      </mesh>

      {/* Globe surface */}
      <mesh geometry={globeGeo} material={shaderMaterial} />

      {/* Latitude lines — subtle graphic detail */}
      {[-0.6, -0.3, 0, 0.3, 0.6].map((yOffset) => {
        const r = Math.sqrt(1 - yOffset * yOffset) * GLOBE_RADIUS;
        return (
          <mesh key={yOffset} position={[0, yOffset * GLOBE_RADIUS, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.002, 4, 48]} />
            <meshBasicMaterial color="#a8cdd9" transparent opacity={0.15} />
          </mesh>
        );
      })}

      {/* Atmosphere halo — warm sky glow */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.12, 32, 32]} />
        <meshBasicMaterial
          color="#c8e2f0"
          transparent
          opacity={0.08}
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
