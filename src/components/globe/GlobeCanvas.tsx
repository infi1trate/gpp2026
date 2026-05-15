import { Suspense, useState, useCallback, useLayoutEffect, useRef, useEffect, forwardRef, useImperativeHandle } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import StylizedGlobe from "./StylizedGlobe";
import { GlobeCity, latLngToVector3 } from "./globeData";
import { type CityEntry } from "@/data/cityManifest";
import * as THREE from "three";
import { setGlobeDragging } from "@/lib/globeDragState";
import { clearAllGlobeHovers } from "@/lib/globeHoverState";
import { setGlobeAutoRotatePaused } from "@/lib/globeAutoRotateState";

interface GlobeCanvasProps {
  onSelectCity: (city: GlobeCity) => void;
  // Selected slug is now broadcast via globeSelectionState. Kept here only as
  // a convenience for callers that still pass it; we don't drill it into the
  // marker tree, so changing it never re-renders the ~150-460 markers.
  selectedSlug?: string | null;
  photoPinSuppressed?: boolean;
  isMobile?: boolean;
  onPhotoPinClick?: (city: CityEntry) => void;
  pinActivityLevel?: "idle" | "active" | "burst";
  isBlastMode?: boolean;
}

export interface GlobeCanvasHandle {
  focusOnLatLng: (lat: number, lng: number) => void;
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

const GlobeCanvas = forwardRef<GlobeCanvasHandle, GlobeCanvasProps>(({ onSelectCity, photoPinSuppressed = false, isMobile = false, onPhotoPinClick, pinActivityLevel = "idle", isBlastMode = false }, ref) => {
  // Drag and "pause auto-rotation while pointer is over globe" used to live in
  // React state and were drilled into StylizedGlobe + every marker. Both are
  // read only inside useFrame, so we keep them as module-level flags / refs
  // and skip the entire React re-render fanout. Only OrbitControls'
  // onStart/onEnd touch React state — once at the start and end of a gesture.
  const hoverTimerRef = useRef<number | null>(null);
  const controlsRef = useRef<any>(null);
  const defaultDistanceRef = useRef<number>(6.6);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Pause the WebGL render loop when the globe is off-screen. This is the single
  // biggest mobile/Safari win — three.js + useFrame would otherwise burn CPU/GPU
  // and battery while the user reads the rest of the long landing page.
  // R3F supports a dynamic `frameloop` prop; "demand" stops the rAF until invalidate().
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Also pause when the tab is hidden (Safari keeps rAF running in background tabs
  // until throttled — explicit pause prevents wasted work and improves battery).
  const [docVisible, setDocVisible] = useState(typeof document === "undefined" ? true : !document.hidden);
  useEffect(() => {
    const onVis = () => setDocVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Drag boundaries: flip the global flag (read by markers + StylizedGlobe in
  // useFrame), flush stuck hover state, and — critically — never call setState
  // here so the marker tree doesn't reconcile on every drag start/end.
  const handleStart = useCallback(() => {
    setGlobeDragging(true);
    setGlobeAutoRotatePaused(true); // ensure auto-rotate is off mid-drag
    clearAllGlobeHovers();
  }, []);
  const handleEnd = useCallback(() => {
    setGlobeDragging(false);
    // Drag end: pointer is rarely still over the original pin, so flush.
    // (Markers re-enter on the next pointermove if the cursor lingers.)
    clearAllGlobeHovers();
  }, []);

  // Hover pause: any mouse movement over canvas pauses auto-rotation;
  // when the cursor leaves, we wait briefly before resuming. Pure ref work —
  // no React re-render of the marker tree.
  const handlePointerEnter = useCallback(() => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setGlobeAutoRotatePaused(true);
  }, []);

  const handlePointerLeave = useCallback(() => {
    // Pointer left the entire globe container — clear any stuck marker hover
    // immediately (the resume timer below only handles auto-rotation).
    clearAllGlobeHovers();
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      setGlobeAutoRotatePaused(false);
      hoverTimerRef.current = null;
    }, 2500);
  }, []);

  // Mobile Safari: touchcancel fires whenever the OS hijacks a gesture
  // (incoming call UI, system swipe, scroll handoff). Without this, a marker
  // can latch a hovered state from the synthetic pointerenter that fired just
  // before cancel — appearing as a "stuck label after touchend".
  const handlePointerCancel = useCallback(() => {
    clearAllGlobeHovers();
    setGlobeDragging(false);
  }, []);

  // Smoothly animate camera distance to a target value
  const animateToDistance = useCallback((targetDist: number, duration = 500) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object as THREE.PerspectiveCamera;
    const start = cam.position.length();
    const clamped = Math.max(2.9, Math.min(8.5, targetDist));
    const startTime = performance.now();
    const animate = () => {
      const t = Math.min(1, (performance.now() - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const dist = start + (clamped - start) * eased;
      cam.position.setLength(dist);
      controls.update();
      if (t < 1) requestAnimationFrame(animate);
    };
    animate();
  }, []);

  const handleZoomIn = useCallback(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object as THREE.PerspectiveCamera;
    animateToDistance(cam.position.length() * 0.82, 350);
  }, [animateToDistance]);

  const handleZoomOut = useCallback(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object as THREE.PerspectiveCamera;
    animateToDistance(cam.position.length() * 1.22, 350);
  }, [animateToDistance]);

  const handleReset = useCallback(() => {
    animateToDistance(defaultDistanceRef.current, 650);
  }, [animateToDistance]);

  // Cluster click → smoothly orbit camera toward the cluster's world position
  // and zoom in. Stops at the lower clamp so users can keep going themselves.
  const handleZoomToTarget = useCallback((target: THREE.Vector3) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object as THREE.PerspectiveCamera;
    const startPos = cam.position.clone();
    const startDist = startPos.length();
    const targetDist = Math.max(2.9, startDist * 0.62);
    // Direction from globe center toward the cluster.
    const dir = target.clone().normalize();
    const endPos = dir.multiplyScalar(targetDist);
    const startTime = performance.now();
    const duration = 700;
    const animate = () => {
      const t = Math.min(1, (performance.now() - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      cam.position.lerpVectors(startPos, endPos, eased);
      cam.lookAt(0, 0, 0);
      controls.update();
      if (t < 1) requestAnimationFrame(animate);
    };
    animate();
  }, []);

  // Expose imperative API for hero search etc.
  useImperativeHandle(ref, () => ({
    focusOnLatLng: (lat: number, lng: number) => {
      const [x, y, z] = latLngToVector3(lat, lng, 1);
      // Briefly pause auto-rotation so the city stays under the camera.
      setGlobeAutoRotatePaused(true);
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = window.setTimeout(() => {
        setGlobeAutoRotatePaused(false);
        hoverTimerRef.current = null;
      }, 4000);
      handleZoomToTarget(new THREE.Vector3(x, y, z));
    },
  }), [handleZoomToTarget]);

  useEffect(() => () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
  }, []);

  return (
    <div
      ref={wrapperRef}
      // Mobile Safari: avoid `-webkit-mask-image` here — it forces an extra
      // off-screen compositor layer per Canvas frame. Plain border-radius +
      // overflow:hidden clips the WebGL canvas just as well visually.
      // touch-action: none lets OrbitControls fully own touch gestures so
      // page scroll never fights a one-finger drag on iOS Safari (the system
      // would otherwise spend ~150ms deciding scroll-vs-rotate per gesture).
      style={{ width: "100%", height: "100%", position: "relative", borderRadius: "32px", overflow: "hidden", touchAction: "none" }}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerCancel}
    >
      <Canvas
        camera={{ position: [0, 0, 6.6], fov: CAMERA_FOV, near: 0.1, far: 30 }}
        style={{ background: "transparent", width: "100%", height: "100%" }}
        gl={{ alpha: true, antialias: !isMobile, powerPreference: "high-performance" }}
        // Mobile Safari: cap DPR at 1 (vs Retina 2-3) — quarters the fragment
        // shader work without a visible difference at globe scale (continents
        // are stylized polygons, not photo). Desktop keeps a sharp 1.5x ceiling.
        dpr={isMobile ? 1 : [1, 1.5]}
        // "demand" pauses the render loop entirely; OrbitControls + animateToDistance
        // already call invalidate() implicitly on user interaction.
        frameloop={inView && docVisible ? "always" : "demand"}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 4]} intensity={0.15} />
        <CameraAutoFit defaultDistanceRef={defaultDistanceRef} />
        <Suspense fallback={null}>
          <StylizedGlobe
            onSelectCity={onSelectCity}
            photoPinSuppressed={photoPinSuppressed}
            isMobile={isMobile}
            onPhotoPinClick={onPhotoPinClick}
            pinActivityLevel={pinActivityLevel}
            isBlastMode={isBlastMode}
            onZoomToTarget={handleZoomToTarget}
          />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          enableZoom
          zoomSpeed={0.55}
          enablePan={false}
          rotateSpeed={0.25}
          dampingFactor={0.05}
          enableDamping
          onStart={handleStart}
          onEnd={handleEnd}
          minPolarAngle={Math.PI * 0.3}
          maxPolarAngle={Math.PI * 0.7}
          minDistance={2.9}
          maxDistance={8.5}
          touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
        />
      </Canvas>

      {/* Minimal zoom controls — Apple Maps inspired */}
      {!isBlastMode && (
        <div
          className="absolute bottom-3 right-3 z-20 flex flex-col items-center gap-1.5 opacity-70 hover:opacity-100 transition-opacity duration-300"
          style={{ pointerEvents: "auto" }}
          onPointerEnter={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col rounded-full bg-white/85 backdrop-blur-md border border-black/5 shadow-[0_2px_10px_hsla(220,30%,15%,0.08)] overflow-hidden">
            <button
              type="button"
              aria-label="Zoom in"
              onClick={handleZoomIn}
              className="w-8 h-8 flex items-center justify-center text-foreground/70 hover:text-foreground hover:bg-black/5 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <line x1="7" y1="2.5" x2="7" y2="11.5" />
                <line x1="2.5" y1="7" x2="11.5" y2="7" />
              </svg>
            </button>
            <div className="h-px bg-black/8 mx-1.5" />
            <button
              type="button"
              aria-label="Zoom out"
              onClick={handleZoomOut}
              className="w-8 h-8 flex items-center justify-center text-foreground/70 hover:text-foreground hover:bg-black/5 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <line x1="2.5" y1="7" x2="11.5" y2="7" />
              </svg>
            </button>
          </div>
          <button
            type="button"
            aria-label="Reset view"
            onClick={handleReset}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/85 backdrop-blur-md border border-black/5 shadow-[0_2px_10px_hsla(220,30%,15%,0.08)] text-foreground/70 hover:text-foreground hover:bg-white transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="7" cy="7" r="4.5" />
              <circle cx="7" cy="7" r="1" fill="currentColor" stroke="none" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
});
GlobeCanvas.displayName = "GlobeCanvas";

export default GlobeCanvas;
