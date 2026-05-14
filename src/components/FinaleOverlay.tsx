import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { usePrefersReducedMotion } from "@/hooks/use-performance";
import { FINALE_VIDEO_URL, FINALE_UNLOCK_SCORE } from "@/lib/gameConstants";

const TRANSITION_MS = 1500;

const FinaleOverlay = () => {
  const { finalePhase, startFinaleVideo, finishFinaleVideo, closeFinale } = usePizzaCounter();
  const reduced = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const advancedRef = useRef(false);

  // Lock body scroll while overlay is active
  useEffect(() => {
    if (finalePhase === "idle") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [finalePhase]);

  // After the celebratory transition, advance to video
  useEffect(() => {
    if (finalePhase !== "transition") return;
    advancedRef.current = false;
    setVideoFailed(false);
    const t = setTimeout(() => {
      if (!advancedRef.current) {
        advancedRef.current = true;
        startFinaleVideo();
      }
    }, reduced ? 600 : TRANSITION_MS);
    return () => clearTimeout(t);
  }, [finalePhase, reduced, startFinaleVideo]);

  // Cleanup video on unmount/exit
  useEffect(() => {
    if (finalePhase !== "video") return;
    const v = videoRef.current;
    return () => {
      if (v) {
        try { v.pause(); v.removeAttribute("src"); v.load(); } catch {}
      }
    };
  }, [finalePhase]);

  if (finalePhase === "idle") return null;

  return (
    <AnimatePresence>
      <motion.div
        key="finale-overlay"
        className="fixed inset-0 z-[200] flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          background:
            "radial-gradient(ellipse at center, hsla(28, 60%, 18%, 0.95) 0%, hsla(15, 50%, 8%, 0.98) 50%, hsla(220, 30%, 4%, 1) 100%)",
        }}
      >
        {/* ── Transition: 50,000 PIZZAS DELIVERED ── */}
        {finalePhase === "transition" && (
          <motion.div
            className="text-center px-6"
            initial={{ scale: reduced ? 1 : 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: reduced ? 0.3 : 0.6, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {!reduced && (
              <motion.div
                aria-hidden
                className="absolute inset-0 pointer-events-none"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.6, 0.2] }}
                transition={{ duration: 1.2, times: [0, 0.3, 1] }}
                style={{
                  background:
                    "radial-gradient(circle at center, hsla(45, 100%, 60%, 0.45) 0%, transparent 60%)",
                }}
              />
            )}
            <h2
              className="font-display text-4xl sm:text-6xl md:text-7xl tracking-tight"
              style={{ color: "hsl(45, 95%, 70%)", textShadow: "0 0 30px hsla(28, 100%, 50%, 0.6)" }}
            >
              {FINALE_UNLOCK_SCORE.toLocaleString()} PIZZAS DELIVERED
            </h2>
            <p
              className="mt-3 text-base sm:text-lg font-display"
              style={{ color: "hsla(40, 50%, 90%, 0.85)" }}
            >
              The world has been fed. Keep the party going.
            </p>
          </motion.div>
        )}

        {/* ── Video phase ── */}
        {finalePhase === "video" && !videoFailed && (
          <>
            <video
              ref={videoRef}
              src={FINALE_VIDEO_URL}
              autoPlay
              muted={isMuted}
              playsInline
              preload="auto"
              className="absolute inset-0 w-full h-full object-cover"
              onEnded={finishFinaleVideo}
              onError={() => setVideoFailed(true)}
              onCanPlay={(e) => {
                const v = e.currentTarget;
                v.play().catch(() => {
                  // Autoplay with sound blocked — retry muted
                  setIsMuted(true);
                  v.muted = true;
                  v.play().catch(() => {});
                });
              }}
            />
            {/* Warm vignette */}
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at center, transparent 55%, hsla(15, 60%, 5%, 0.55) 100%)",
              }}
            />
            {isMuted && (
              <button
                type="button"
                onClick={() => {
                  setIsMuted(false);
                  if (videoRef.current) {
                    videoRef.current.muted = false;
                    videoRef.current.play().catch(() => {});
                  }
                }}
                className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 text-xs font-display uppercase tracking-wider rounded-full flex items-center gap-2"
                style={{
                  background: "hsla(0, 0%, 0%, 0.55)",
                  color: "hsla(40, 50%, 95%, 0.95)",
                  border: "1px solid hsla(40, 60%, 80%, 0.4)",
                  backdropFilter: "blur(6px)",
                }}
              >
                🔊 Tap for sound
              </button>
            )}
            <button
              type="button"
              onClick={finishFinaleVideo}
              className="absolute top-4 right-4 px-3 py-1.5 text-xs font-display uppercase tracking-wider rounded-full"
              style={{
                background: "hsla(0, 0%, 0%, 0.45)",
                color: "hsla(40, 50%, 95%, 0.95)",
                border: "1px solid hsla(40, 60%, 80%, 0.3)",
                backdropFilter: "blur(6px)",
              }}
            >
              Skip ›
            </button>
          </>
        )}

        {/* ── End card (also serves as video fallback) ── */}
        {(finalePhase === "endcard" || (finalePhase === "video" && videoFailed)) && (
          <motion.div
            className="text-center px-6 max-w-lg"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <h2
              className="font-display text-3xl sm:text-5xl tracking-tight"
              style={{ color: "hsl(45, 95%, 72%)", textShadow: "0 0 24px hsla(28, 100%, 50%, 0.5)" }}
            >
              FINALE UNLOCKED
            </h2>
            <p className="mt-3 text-sm sm:text-base font-display" style={{ color: "hsla(40, 50%, 92%, 0.85)" }}>
              {FINALE_UNLOCK_SCORE.toLocaleString()} pizzas delivered. Keep climbing the leaderboard.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={closeFinale}
                className="px-5 py-3 rounded-full font-display text-sm uppercase tracking-wider"
                style={{
                  background: "linear-gradient(135deg, hsl(15, 90%, 55%), hsl(35, 95%, 55%))",
                  color: "hsl(20, 30%, 12%)",
                  boxShadow: "0 8px 24px hsla(15, 80%, 40%, 0.5)",
                }}
              >
                Keep Playing
              </button>
              <button
                type="button"
                onClick={closeFinale}
                className="px-5 py-3 rounded-full font-display text-sm uppercase tracking-wider"
                style={{
                  background: "hsla(0, 0%, 100%, 0.08)",
                  color: "hsla(40, 50%, 95%, 0.95)",
                  border: "1px solid hsla(40, 60%, 80%, 0.3)",
                }}
              >
                Explore the Party
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default FinaleOverlay;
