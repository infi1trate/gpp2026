import { useRef, useMemo, useState, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getDeviceTier } from "@/hooks/use-performance";
import CityMarker from "./CityMarker";
import ClusterMarker, { buildClusters } from "./ClusterMarker";
import LivePhotoPinMarker from "./LivePhotoPinMarker";
import { GlobeCity } from "./globeData";
import { createEarthTexture } from "./earthTexture";
import { type CityEntry } from "@/data/cityManifest";
import { useMergedCities } from "@/hooks/use-merged-cities";
import { useRsvpReady } from "@/hooks/use-rsvp-ready";
import { normalizeKey } from "@/lib/rsvpEvents";
import { isGlobeDragging } from "@/lib/globeDragState";
import { isGlobeAutoRotatePaused } from "@/lib/globeAutoRotateState";

interface StylizedGlobeProps {
  onSelectCity: (city: GlobeCity) => void;
  // NOTE: drag/hover/selection state is intentionally NOT a prop here.
  // - drag → isGlobeDragging() (module ref)
  // - hover-pause → isGlobeAutoRotatePaused() (module ref)
  // - selection → useGlobeSelected(slug) inside each marker
  // Removing these props means the entire marker tree no longer reconciles
  // when the user starts/stops dragging or selects a city — only the two
  // markers whose own selection state actually changed re-render.
  photoPinSuppressed?: boolean;
  isMobile?: boolean;
  onPhotoPinClick?: (city: CityEntry) => void;
  pinActivityLevel?: "idle" | "active" | "burst";
  isBlastMode?: boolean;
  onZoomToTarget?: (target: THREE.Vector3) => void;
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

    // 4-step cel-shaded lighting
    float rawLight = dot(vNormal, normalize(vec3(0.35, 0.85, 0.7)));
    float light;
    if (rawLight > 0.4) {
      light = 1.08;
    } else if (rawLight > 0.15) {
      light = 0.96;
    } else if (rawLight > -0.1) {
      light = 0.84;
    } else {
      light = 0.70;
    }
    color *= light;

    // Atmosphere rim glow
    float fresnel = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.5);
    color = mix(color, vec3(0.72, 0.88, 0.96), fresnel * 0.5);

    // Warm highlight on lit side
    float sunSide = max(dot(vNormal, normalize(vec3(0.5, 0.3, 0.8))), 0.0);
    color += vec3(0.04, 0.03, 0.01) * sunSide;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const OUTLINE_SCALE = 1.016;

const StylizedGlobe = ({ onSelectCity, photoPinSuppressed = false, isMobile = false, onPhotoPinClick, pinActivityLevel = "idle", isBlastMode = false, onZoomToTarget }: StylizedGlobeProps) => {
  const groupRef = useRef<THREE.Group>(null!);
  const rotationSpeed = useRef(0.05);
  const blastTiltApplied = useRef(false);
  const tier = useMemo(() => getDeviceTier(), []);
  const segments = tier === "low" ? 48 : tier === "mid" ? 64 : 96;
  const globeCities = useMergedCities();

  // Track camera distance bucket so clustering re-evaluates only when zoom
  // crosses meaningful thresholds (not every frame).
  const [zoomBucket, setZoomBucket] = useState(6.6);
  const lastBucketRef = useRef(6.6);

  const rsvpReady = useRsvpReady();
  const hasActive = useCallback(
    (c: GlobeCity) => c.photos.length > 0 || rsvpReady.has(normalizeKey(c.slug)) || rsvpReady.has(normalizeKey(c.name)),
    [rsvpReady],
  );

  const markerEntries = useMemo(
    () => buildClusters(globeCities, zoomBucket, GLOBE_RADIUS, hasActive),
    [globeCities, zoomBucket, hasActive],
  );

  const handleClusterZoom = useCallback((target: THREE.Vector3) => {
    if (onZoomToTarget) onZoomToTarget(target);
  }, [onZoomToTarget]);

  // Stable onSelect: wrap the incoming callback in a ref so its identity
  // never changes from the markers' perspective. Without this, every change
  // to a HeroSection dependency (blastState etc.) would re-render every
  // marker even though their behavior is identical.
  const onSelectRef = useRef(onSelectCity);
  useEffect(() => { onSelectRef.current = onSelectCity; }, [onSelectCity]);
  const stableOnSelect = useCallback((c: GlobeCity) => onSelectRef.current(c), []);

  const globeGeo = useMemo(() => new THREE.SphereGeometry(GLOBE_RADIUS, segments, Math.round(segments * 0.67)), [segments]);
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

  // Mobile Safari: WebGL contexts on iOS are bounded — repeated mount/unmount
  // of the Hero (e.g., Sky Drop / Stack mode transitions) would otherwise leak
  // GPU memory because three.js doesn't auto-dispose. Explicit dispose on
  // unmount keeps the heap flat across many opens/closes.
  useEffect(() => () => {
    globeGeo.dispose();
    shaderMaterial.dispose();
    earthTexture.dispose();
  }, [globeGeo, shaderMaterial, earthTexture]);

  const blastElapsedRef = useRef(0);

  useFrame(({ camera }, delta) => {
    if (!groupRef.current) return;

    // Bucket camera distance into 0.4 steps so clustering re-evaluates
    // smoothly without thrashing on every frame.
    const camDist = camera.position.length();
    const bucket = Math.round(camDist / 0.4) * 0.4;
    if (bucket !== lastBucketRef.current) {
      lastBucketRef.current = bucket;
      setZoomBucket(bucket);
    }

    if (isBlastMode) {
      blastElapsedRef.current += delta;
      // Ramp spin speed over time: 0.35 → 0.55 over 12s
      const timeRamp = Math.min(1, blastElapsedRef.current / 12);
      const blastSpeed = 0.35 + timeRamp * 0.2;
      rotationSpeed.current += (blastSpeed - rotationSpeed.current) * 0.04;
      groupRef.current.rotation.y += delta * rotationSpeed.current;
      // Subtle diagonal tilt — ease toward target
      groupRef.current.rotation.x += (0.15 - groupRef.current.rotation.x) * 0.03;
      groupRef.current.rotation.z += (0.08 - groupRef.current.rotation.z) * 0.03;
      // Snap Y to show landmasses on first entry
      if (!blastTiltApplied.current) {
        groupRef.current.rotation.y = -0.6;
        blastTiltApplied.current = true;
      }
    } else {
      blastElapsedRef.current = 0;
      // Read drag/pause from module flags — no React state in the hot path,
      // so changing either does not re-render the marker tree.
      const targetSpeed = isGlobeDragging() || isGlobeAutoRotatePaused() ? 0 : 0.07;
      rotationSpeed.current += (targetSpeed - rotationSpeed.current) * 0.015;
      groupRef.current.rotation.y += delta * rotationSpeed.current;
      // Ease back to neutral tilt
      groupRef.current.rotation.x += (0 - groupRef.current.rotation.x) * 0.04;
      groupRef.current.rotation.z += (0 - groupRef.current.rotation.z) * 0.04;
      blastTiltApplied.current = false;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Outline shell */}
      <mesh scale={[OUTLINE_SCALE, OUTLINE_SCALE, OUTLINE_SCALE]}>
        <sphereGeometry args={[GLOBE_RADIUS, segments, Math.round(segments * 0.67)]} />
        <meshBasicMaterial color="#5a9aaf" side={THREE.BackSide} />
      </mesh>

      {/* Globe surface */}
      <mesh geometry={globeGeo} material={shaderMaterial} />

      {/* Subtle latitude lines */}
      {[-0.55, -0.27, 0, 0.27, 0.55].map((yOffset) => {
        const r = Math.sqrt(1 - yOffset * yOffset) * GLOBE_RADIUS;
        return (
          <mesh key={yOffset} position={[0, yOffset * GLOBE_RADIUS, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.0012, 4, 64]} />
            <meshBasicMaterial color="#a0c8d8" transparent opacity={0.08} />
          </mesh>
        );
      })}

      {/* Inner atmosphere glow — skip on low-end */}
      {tier !== "low" && (
        <mesh>
          <sphereGeometry args={[GLOBE_RADIUS + 0.07, 32, 32]} />
          <meshBasicMaterial color="#a8d8f0" transparent opacity={0.05} side={THREE.BackSide} />
        </mesh>
      )}

      {/* Outer atmosphere halo */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.2, 32, 32]} />
        <meshBasicMaterial color="#c4dfef" transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>

      {/* City markers — clustered when zoomed out, individual when close.
          NOTE: selectedSlug is NOT passed; markers subscribe per-slug via
          useGlobeSelected, and onSelect is wrapped in a stable ref below so
          a parent callback identity change never re-renders the marker tree. */}
      {markerEntries.map((entry) => {
        if (entry.kind === "single") {
          return (
            <CityMarker
              key={`m-${entry.city.slug}`}
              city={entry.city}
              radius={GLOBE_RADIUS}
              onSelect={stableOnSelect}
              globeRef={groupRef}
            />
          );
        }
        return (
          <ClusterMarker
            key={`c-${entry.primary.slug}-${entry.cities.length}`}
            position={entry.position}
            count={entry.cities.length}
            hasActive={entry.hasActive}
            onZoomToCluster={handleClusterZoom}
          />
        );
      })}

      {/* Live photo pin — disabled per product decision */}
      {/* <LivePhotoPinMarker
        radius={GLOBE_RADIUS}
        suppressed={photoPinSuppressed}
        isMobile={isMobile}
        onCityClick={onPhotoPinClick}
        activityLevel={pinActivityLevel}
      /> */}
    </group>
  );
};

export default StylizedGlobe;
