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
      camera={{ position: [0, 0, 5], fov: 45 }}
      style={{ background: "transparent" }}
      gl={{ alpha: true, antialias: true }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 5, 5]} intensity={0.3} />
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
        rotateSpeed={0.5}
        onStart={handleStart}
        onEnd={handleEnd}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.8}
      />
    </Canvas>
  );
};

export default GlobeCanvas;
