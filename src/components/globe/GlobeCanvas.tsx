import { Suspense, useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import StylizedGlobe from "./StylizedGlobe";
import { GlobeCity } from "./globeData";

interface GlobeCanvasProps {
  onSelectCity: (city: GlobeCity) => void;
  selectedSlug: string | null;
}

const GlobeCanvas = ({ onSelectCity, selectedSlug }: GlobeCanvasProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleStart = useCallback(() => setIsDragging(true), []);
  const handleEnd = useCallback(() => setIsDragging(false), []);

  return (
    <Canvas
      camera={{ position: [0, 0, 4.8], fov: 42 }}
      style={{ background: "transparent", width: "100%", height: "100%" }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 1.5]}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={0.15} />
      <Suspense fallback={null}>
        <StylizedGlobe
          onSelectCity={onSelectCity}
          selectedSlug={selectedSlug}
          isDragging={isDragging}
        />
      </Suspense>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.25}
        dampingFactor={0.05}
        enableDamping
        onStart={handleStart}
        onEnd={handleEnd}
        minPolarAngle={Math.PI * 0.3}
        maxPolarAngle={Math.PI * 0.7}
      />
    </Canvas>
  );
};

export default GlobeCanvas;
