import { Suspense, useState, useCallback, useLayoutEffect, useRef, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import StylizedGlobe from "./StylizedGlobe";
import { GlobeCity } from "./globeData";
import { type CityEntry } from "@/data/cityManifest";
import * as THREE from "three";

interface GlobeCanvasProps {
  onSelectCity: (city: GlobeCity) => void;
  selectedSlug: string | null;
  photoPinSuppressed?: boolean;
  isMobile?: boolean;
  onPhotoPinClick?: (city: CityEntry) => void;
  pinActivityLevel?: "idle" | "active" | "burst";
  isBlastMode?: boolean;
}

const CAMERA_FOV = 50;
const CAMERA_PADDING = 1.08;
const GLOBE_OUTER_RADIUS = 2.2;

const CameraAutoFit = ({ defaultDistanceRef }: { defaultDistanceRef: React.MutableRefObject<number> }) => {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera) || size.height === 0) return;

    const aspect = Math.max(size.width / size.height, 0.35);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const fitDistance =
      (GLOBE_OUTER_RADIUS / (Math.tan(halfFov) * Math.min(1, aspect))) * CAMERA_PADDING;

    const dist = Math.max(6.2, fitDistance);
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    defaultDistanceRef.current = dist;
  }, [camera, size.height, size.width, defaultDistanceRef]);

  return null;
};

const GlobeCanvas = ({ onSelectCity, selectedSlug, photoPinSuppressed = false, isMobile = false, onPhotoPinClick, pinActivityLevel = "idle", isBlastMode = false }: GlobeCanvasProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);
  const controlsRef = useRef<any>(null);
  const defaultDistanceRef = useRef<number>(6.6);

  const handleStart = useCallback(() => setIsDragging(true), []);
  const handleEnd = useCallback(() => setIsDragging(false), []);

  // Hover pause: any mouse movement over canvas pauses auto-rotation;
  // when the cursor leaves, we wait briefly before resuming.
  const handlePointerEnter = useCallback(() => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsHovered(true);
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      setIsHovered(false);
      hoverTimerRef.current = null;
    }, 2500);
  }, []);

  // Double-click to gracefully reset zoom & rotation
  const handleDoubleClick = useCallback(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object as THREE.PerspectiveCamera;
    const target = defaultDistanceRef.current;
    const start = cam.position.length();
    const startTime = performance.now();
    const duration = 600;
    const animate = () => {
      const t = Math.min(1, (performance.now() - startTime) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const dist = start + (target - start) * eased;
      cam.position.setLength(dist);
      controls.update();
      if (t < 1) requestAnimationFrame(animate);
    };
    animate();
  }, []);

  useEffect(() => () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
  }, []);

  return (
    <div
      style={{ width: "100%", height: "100%" }}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onDoubleClick={handleDoubleClick}
    >
      <Canvas
        camera={{ position: [0, 0, 6.6], fov: CAMERA_FOV, near: 0.1, far: 30 }}
        style={{ background: "transparent", width: "100%", height: "100%" }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 4]} intensity={0.15} />
        <CameraAutoFit defaultDistanceRef={defaultDistanceRef} />
        <Suspense fallback={null}>
          <StylizedGlobe
            onSelectCity={onSelectCity}
            selectedSlug={selectedSlug}
            isDragging={isDragging}
            isHovered={isHovered}
            photoPinSuppressed={photoPinSuppressed}
            isMobile={isMobile}
            onPhotoPinClick={onPhotoPinClick}
            pinActivityLevel={pinActivityLevel}
            isBlastMode={isBlastMode}
          />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          enableZoom
          enablePan={false}
          rotateSpeed={0.25}
          dampingFactor={0.05}
          enableDamping
          onStart={handleStart}
          onEnd={handleEnd}
          minPolarAngle={Math.PI * 0.3}
          maxPolarAngle={Math.PI * 0.7}
          minDistance={3.6}
          maxDistance={8.5}
          zoomSpeed={0.55}
        />
      </Canvas>
    </div>
  );
};

export default GlobeCanvas;
