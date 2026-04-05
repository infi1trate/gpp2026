import { Suspense, useState, useCallback, useLayoutEffect } from "react";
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

const CameraAutoFit = () => {
  const { camera, size } = useThree();

  useLayoutEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera) || size.height === 0) return;

    const aspect = Math.max(size.width / size.height, 0.35);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const fitDistance =
      (GLOBE_OUTER_RADIUS / (Math.tan(halfFov) * Math.min(1, aspect))) * CAMERA_PADDING;

    camera.position.set(0, 0, Math.max(6.2, fitDistance));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.height, size.width]);

  return null;
};

const GlobeCanvas = ({ onSelectCity, selectedSlug, photoPinSuppressed = false, isMobile = false, onPhotoPinClick, pinActivityLevel = "idle", isBlastMode = false }: GlobeCanvasProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleStart = useCallback(() => setIsDragging(true), []);
  const handleEnd = useCallback(() => setIsDragging(false), []);

  return (
    <Canvas
      camera={{ position: [0, 0, 6.6], fov: CAMERA_FOV, near: 0.1, far: 30 }}
      style={{ background: "transparent", width: "100%", height: "100%" }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 1.5]}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={0.15} />
      <CameraAutoFit />
      <Suspense fallback={null}>
        <StylizedGlobe
          onSelectCity={onSelectCity}
          selectedSlug={selectedSlug}
          isDragging={isDragging}
          photoPinSuppressed={photoPinSuppressed}
          isMobile={isMobile}
          onPhotoPinClick={onPhotoPinClick}
          pinActivityLevel={pinActivityLevel}
          isBlastMode={isBlastMode}
        />
      </Suspense>
      <OrbitControls
        enableZoom={isMobile}
        enablePan={false}
        rotateSpeed={0.25}
        dampingFactor={0.05}
        enableDamping
        onStart={handleStart}
        onEnd={handleEnd}
        minPolarAngle={Math.PI * 0.3}
        maxPolarAngle={Math.PI * 0.7}
        minDistance={4.5}
        maxDistance={9}
        zoomSpeed={0.6}
      />
    </Canvas>
  );
};

export default GlobeCanvas;
