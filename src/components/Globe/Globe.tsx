import { useEffect, useRef, useState, useCallback } from "react";
import createGlobe from "cobe";
import { cities, type City } from "./globe-data";
import CityPhotoViewer from "./CityPhotoViewer";

/** Convert lat/lng (degrees) to a unit-sphere [x,y,z]. */
function latLngToXYZ(lat: number, lng: number): [number, number, number] {
  const phi = (lat * Math.PI) / 180;
  const theta = (lng * Math.PI) / 180;
  return [Math.cos(phi) * Math.sin(theta), Math.sin(phi), Math.cos(phi) * Math.cos(theta)];
}

/**
 * Project a [x,y,z] point to 2D screen coords given current globe rotation.
 * Returns { x, y, visible } where visible means the point faces the camera.
 */
function project(
  xyz: [number, number, number],
  phi: number,
  theta: number,
  size: number,
): { x: number; y: number; visible: boolean } {
  // Rotate around Y (phi) then X (theta)
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosTheta = Math.cos(theta);
  const sinTheta = Math.sin(theta);

  const [x0, y0, z0] = xyz;

  // Rotate Y
  const x1 = x0 * cosPhi + z0 * sinPhi;
  const z1 = -x0 * sinPhi + z0 * cosPhi;
  const y1 = y0;

  // Rotate X
  const y2 = y1 * cosTheta - z1 * sinTheta;
  const z2 = y1 * sinTheta + z1 * cosTheta;

  const half = size / 2;
  return {
    x: half + x1 * half,
    y: half - y2 * half,
    visible: z2 > 0.15, // slight threshold so labels don't pop at the very edge
  };
}

const Globe = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);
  const phiRef = useRef(0);
  const thetaRef = useRef(0.25);
  const widthRef = useRef(0);
  const [pinPositions, setPinPositions] = useState<
    { city: City; x: number; y: number; visible: boolean }[]
  >([]);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Pre-compute city XYZ positions
  const cityXYZRef = useRef(cities.map((c) => ({ city: c, xyz: latLngToXYZ(c.lat, c.lng) })));

  const handleCityClick = useCallback((city: City) => {
    setSelectedCity(city);
    setDialogOpen(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let currentPhi = 0;
    const theta = 0.25; // slight tilt

    const onResize = () => {
      const rect = container.getBoundingClientRect();
      widthRef.current = rect.width;
    };
    onResize();
    window.addEventListener("resize", onResize);

    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio, 2),
      width: widthRef.current * 2,
      height: widthRef.current * 2,
      phi: 0,
      theta,
      dark: 0,
      diffuse: 1.2,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [0.78, 0.90, 0.97],    // light sky blue
      markerColor: [0.85, 0.18, 0.15],   // pizza-red
      glowColor: [0.85, 0.93, 0.98],     // soft sky glow
      markers: cities.map((c) => ({ location: [c.lat, c.lng], size: 0.07 })),
      onRender: (state) => {
        // Auto-rotate unless user is dragging
        if (pointerInteracting.current === null) {
          currentPhi += 0.003;
        }
        state.phi = currentPhi + pointerInteractionMovement.current;
        state.theta = theta;
        state.width = widthRef.current * 2;
        state.height = widthRef.current * 2;

        phiRef.current = state.phi;
        thetaRef.current = state.theta;

        // Update pin screen positions
        const size = widthRef.current;
        const positions = cityXYZRef.current.map(({ city, xyz }) => {
          const p = project(xyz, state.phi, state.theta, size);
          return { city, ...p };
        });
        setPinPositions(positions);
      },
    });

    // Drag handlers
    const onPointerDown = (e: PointerEvent) => {
      pointerInteracting.current = e.clientX - pointerInteractionMovement.current;
      canvas.style.cursor = "grabbing";
    };
    const onPointerUp = () => {
      pointerInteracting.current = null;
      canvas.style.cursor = "grab";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (pointerInteracting.current !== null) {
        const delta = e.clientX - pointerInteracting.current;
        pointerInteractionMovement.current = delta / 200;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (pointerInteracting.current !== null && e.touches[0]) {
        const delta = e.touches[0].clientX - pointerInteracting.current;
        pointerInteractionMovement.current = delta / 200;
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointerout", onPointerUp);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("touchmove", onTouchMove);

    canvas.style.cursor = "grab";

    return () => {
      globe.destroy();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerout", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return (
    <>
      <div ref={containerRef} className="relative w-full max-w-[500px] mx-auto aspect-square">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ contain: "layout paint size" }}
        />

        {/* Clickable city pin labels */}
        {pinPositions.map(
          ({ city, x, y, visible }) =>
            visible && (
              <button
                key={city.name}
                onClick={() => handleCityClick(city)}
                className="absolute flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 shadow-md text-xs font-display font-bold text-gray-800 hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer whitespace-nowrap -translate-x-1/2 -translate-y-1/2 backdrop-blur-sm border border-white/50"
                style={{
                  left: x,
                  top: y,
                  pointerEvents: "auto",
                }}
              >
                <span>{city.flag}</span>
                <span>{city.name}</span>
              </button>
            ),
        )}
      </div>

      <CityPhotoViewer city={selectedCity} open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
};

export default Globe;
