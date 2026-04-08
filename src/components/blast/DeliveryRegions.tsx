import { useState, useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Region {
  id: number;
  x: number;
  y: number;
  label: string;
  accentHue: number;
  deliveryCount: number;
  spawnedAt: number;
}

export interface DeliveryRegionsRef {
  checkHit: (x: number, y: number) => number;
  notifyHit: (x: number, y: number) => void;
}

const REGION_RADIUS = 70;
const REGION_LIFETIME = 2500; // 2.5s per location
const MAX_REGIONS = 2;
let regionIdCounter = 0;

const CITY_LABELS = [
  "São Paulo", "Tokyo", "Rome", "New York", "Paris", "Lagos",
  "Mumbai", "London", "Seoul", "Cairo", "Berlin", "Sydney",
  "Mexico City", "Jakarta", "Istanbul", "Bangkok", "Nairobi",
  "Buenos Aires", "Toronto", "Dubai", "Singapore", "Manila",
];

const ACCENT_HUES = [5, 25, 45, 200, 280, 340, 150, 60];

function globeRadius(): number {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  return Math.min(vw, vh) * 0.32;
}

/** Place region randomly on the visible globe disk */
function randomGlobePosition(): { x: number; y: number } {
  const r = globeRadius() * 0.78;
  const angle = Math.random() * Math.PI * 2;
  // Bias toward edges for better coverage
  const dist = r * (0.25 + Math.random() * 0.75);
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist };
}

const DeliveryRegions = forwardRef<DeliveryRegionsRef, { active: boolean }>(({ active }, ref) => {
  const [regions, setRegions] = useState<Region[]>([]);
  const regionsRef = useRef<Region[]>([]);
  const [absorptions, setAbsorptions] = useState<{ id: number; regionId: number }[]>([]);
  const absorptionId = useRef(0);
  const labelIndexRef = useRef(0);

  useEffect(() => { regionsRef.current = regions; }, [regions]);

  const spawnRegion = useCallback(() => {
    const pos = randomGlobePosition();
    const label = CITY_LABELS[labelIndexRef.current % CITY_LABELS.length];
    labelIndexRef.current++;
    const hue = ACCENT_HUES[Math.floor(Math.random() * ACCENT_HUES.length)];

    const region: Region = {
      id: ++regionIdCounter,
      x: pos.x,
      y: pos.y,
      label,
      accentHue: hue,
      deliveryCount: 0,
      spawnedAt: Date.now(),
    };

    setRegions(prev => [...prev.filter(r => Date.now() - r.spawnedAt < REGION_LIFETIME), region].slice(-MAX_REGIONS));

    // Auto-expire
    setTimeout(() => {
      setRegions(prev => prev.filter(r => r.id !== region.id));
    }, REGION_LIFETIME);
  }, []);

  // Spawn loop — fast cycling
  useEffect(() => {
    if (!active) { setRegions([]); labelIndexRef.current = 0; return; }

    // Spawn first immediately
    spawnRegion();
    const interval = setInterval(() => {
      spawnRegion();
    }, 1800); // New target every 1.8s for overlap

    return () => { clearInterval(interval); setRegions([]); };
  }, [active, spawnRegion]);

  useImperativeHandle(ref, () => ({
    checkHit: (hitX: number, hitY: number) => {
      const cx = document.documentElement.clientWidth / 2;
      const cy = window.innerHeight / 2;
      for (const region of regionsRef.current) {
        const dist = Math.sqrt((hitX - (cx + region.x)) ** 2 + (hitY - (cy + region.y)) ** 2);
        if (dist < REGION_RADIUS) return dist < REGION_RADIUS * 0.4 ? 3 : 2;
      }
      return 0;
    },
    notifyHit: (hitX: number, hitY: number) => {
      const cx = document.documentElement.clientWidth / 2;
      const cy = window.innerHeight / 2;
      setRegions(prev => prev.map(region => {
        const dist = Math.sqrt((hitX - (cx + region.x)) ** 2 + (hitY - (cy + region.y)) ** 2);
        if (dist < REGION_RADIUS) {
          const aid = ++absorptionId.current;
          setAbsorptions(prev => [...prev.slice(-4), { id: aid, regionId: region.id }]);
          setTimeout(() => setAbsorptions(prev => prev.filter(a => a.id !== aid)), 400);
          return { ...region, deliveryCount: region.deliveryCount + 1 };
        }
        return region;
      }));
    },
  }), []);

  const cx = typeof window !== "undefined" ? document.documentElement.clientWidth / 2 : 500;
  const cy = typeof window !== "undefined" ? window.innerHeight / 2 : 400;

  return (
    <div className="fixed inset-0 pointer-events-none z-[156]" aria-hidden="true">
      <AnimatePresence mode="popLayout">
        {regions.map(region => {
          const isAbsorbing = absorptions.some(a => a.regionId === region.id);
          const hue = region.accentHue;
          const fills = region.deliveryCount;
          const fillOpacity = Math.min(0.35, 0.12 + fills * 0.04);

          return (
            <motion.div
              key={region.id}
              className="absolute"
              style={{
                left: cx + region.x,
                top: cy + region.y,
                width: REGION_RADIUS * 2,
                height: REGION_RADIUS * 2,
                transform: "translate(-50%, -50%)",
              }}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.2, opacity: 0, transition: { duration: 0.3, ease: "easeIn" } }}
              transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
            >
              {/* Outer pulsing ring */}
              <motion.div
                className="absolute inset-[-8px]"
                style={{
                  borderRadius: "50%",
                  border: `2px solid hsla(${hue}, 70%, 60%, 0.4)`,
                }}
                animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Main target circle */}
              <div
                className="absolute inset-0"
                style={{
                  borderRadius: "50%",
                  background: `radial-gradient(circle, hsla(${hue}, 65%, 55%, ${fillOpacity}) 0%, hsla(${hue}, 60%, 50%, ${fillOpacity * 0.3}) 70%, transparent 100%)`,
                }}
              />

              {/* Clear border ring */}
              <div
                className="absolute inset-0"
                style={{
                  borderRadius: "50%",
                  border: `2.5px solid hsla(${hue}, 70%, 60%, ${Math.min(0.7, 0.35 + fills * 0.06)})`,
                  boxShadow: `0 0 12px hsla(${hue}, 70%, 55%, 0.2), inset 0 0 8px hsla(${hue}, 60%, 50%, 0.1)`,
                }}
              />

              {/* Crosshair lines */}
              <div
                className="absolute"
                style={{
                  top: "50%", left: "15%", right: "15%",
                  height: "1px",
                  background: `hsla(${hue}, 60%, 65%, 0.25)`,
                  transform: "translateY(-0.5px)",
                }}
              />
              <div
                className="absolute"
                style={{
                  left: "50%", top: "15%", bottom: "15%",
                  width: "1px",
                  background: `hsla(${hue}, 60%, 65%, 0.25)`,
                  transform: "translateX(-0.5px)",
                }}
              />

              {/* Center dot */}
              <div
                className="absolute"
                style={{
                  top: "50%", left: "50%",
                  width: "6px", height: "6px",
                  borderRadius: "50%",
                  background: `hsla(${hue}, 75%, 60%, 0.6)`,
                  transform: "translate(-50%, -50%)",
                  boxShadow: `0 0 6px hsla(${hue}, 75%, 55%, 0.4)`,
                }}
              />

              {/* Absorption ripple */}
              <AnimatePresence>
                {isAbsorbing && (
                  <motion.div
                    className="absolute inset-[-15%]"
                    style={{
                      borderRadius: "50%",
                      border: `2px solid hsla(${hue}, 80%, 65%, 0.6)`,
                    }}
                    initial={{ opacity: 0.8, scale: 0.85 }}
                    animate={{ opacity: 0, scale: 1.4 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  />
                )}
              </AnimatePresence>

              {/* Hit pizza burst */}
              <AnimatePresence>
                {isAbsorbing && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 1, scale: 0.4 }}
                    animate={{ opacity: 0, scale: 1.3 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <span className="text-xl">🍕</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* City label — always visible */}
              <motion.div
                className="absolute whitespace-nowrap pointer-events-none"
                style={{
                  top: "100%",
                  left: "50%",
                  transform: "translate(-50%, 6px)",
                }}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <span
                  className="font-display text-[10px] sm:text-xs font-bold tracking-wide uppercase"
                  style={{
                    color: `hsla(${hue}, 60%, 75%, 0.9)`,
                    textShadow: "0 1px 6px hsla(0, 0%, 0%, 0.6)",
                    letterSpacing: "0.08em",
                  }}
                >
                  📍 {region.label}
                </span>
                {fills > 0 && (
                  <span
                    className="ml-1 text-[9px] font-semibold"
                    style={{ color: `hsla(${hue}, 70%, 70%, 0.7)` }}
                  >
                    ×{fills}
                  </span>
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
});

DeliveryRegions.displayName = "DeliveryRegions";
export default DeliveryRegions;
