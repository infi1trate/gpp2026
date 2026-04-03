import { useState, useEffect, useRef, useCallback } from "react";

/**
 * Detect if user prefers reduced motion
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mql.matches);
    const handler = () => setReduced(mql.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);
  return reduced;
}

/**
 * Returns true if the element is currently in the viewport
 */
export function useInViewport(
  ref: React.RefObject<Element | null>,
  { rootMargin = "200px", threshold = 0 }: { rootMargin?: string; threshold?: number } = {}
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);

  return inView;
}

/**
 * Device tier: 'low' | 'mid' | 'high'
 * Based on hardware concurrency, device memory, and screen size
 */
export type DeviceTier = "low" | "mid" | "high";

let _cachedTier: DeviceTier | null = null;

export function getDeviceTier(): DeviceTier {
  if (_cachedTier) return _cachedTier;

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = navigator.hardwareConcurrency || 2;
  const memory = nav.deviceMemory || 4;
  const isMobile = window.innerWidth < 768;

  let score = 0;
  if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;
  if (memory >= 8) score += 2;
  else if (memory >= 4) score += 1;
  if (!isMobile) score += 1;

  if (score >= 4) _cachedTier = "high";
  else if (score >= 2) _cachedTier = "mid";
  else _cachedTier = "low";

  return _cachedTier;
}

export function useDeviceTier(): DeviceTier {
  const [tier] = useState(() => getDeviceTier());
  return tier;
}

/**
 * Performance config derived from device tier
 */
export interface PerfConfig {
  maxBurstParticles: number;
  maxConfettiSlices: number;
  maxPhotoPins: number;
  maxPizzaRainDrops: number;
  maxBlastEmojis: number;
  enableClouds: boolean;
  enableConfetti: boolean;
  globeSegments: number;
  globeMarkerDetail: number;
}

export function usePerfConfig(): PerfConfig {
  const tier = useDeviceTier();
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return {
      maxBurstParticles: 4,
      maxConfettiSlices: 0,
      maxPhotoPins: 1,
      maxPizzaRainDrops: 100,
      maxBlastEmojis: 20,
      enableClouds: false,
      enableConfetti: false,
      globeSegments: 48,
      globeMarkerDetail: 4,
    };
  }

  if (tier === "low") {
    return {
      maxBurstParticles: 8,
      maxConfettiSlices: 4,
      maxPhotoPins: 2,
      maxPizzaRainDrops: 300,
      maxBlastEmojis: 40,
      enableClouds: false,
      enableConfetti: false,
      globeSegments: 48,
      globeMarkerDetail: 6,
    };
  }

  if (tier === "mid") {
    return {
      maxBurstParticles: 16,
      maxConfettiSlices: 6,
      maxPhotoPins: 3,
      maxPizzaRainDrops: 600,
      maxBlastEmojis: 60,
      enableClouds: true,
      enableConfetti: true,
      globeSegments: 64,
      globeMarkerDetail: 8,
    };
  }

  // high
  return {
    maxBurstParticles: 24,
    maxConfettiSlices: 8,
    maxPhotoPins: 5,
    maxPizzaRainDrops: 1000,
    maxBlastEmojis: 80,
    enableClouds: true,
    enableConfetti: true,
    globeSegments: 96,
    globeMarkerDetail: 8,
  };
}
