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
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      style={{ background: "transparent" }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 1.5]}
    >
      {/* Flat, even lighting */}
      <ambientLight intensity={1.05} />
      <directionalLight position={[3, 5, 4]} intensity={0.12} />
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
        rotateSpeed={0.35}
        dampingFactor={0.08}
        enableDamping
        onStart={handleStart}
        onEnd={handleEnd}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.75}
      />
    </Canvas>
  );
};

export default GlobeCanvas;
