import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { usePrefersReducedMotion } from "@/hooks/use-performance";
import { PixelButton } from "@/components/ui/pixel-button";
import { FINALE_VIDEO_URL, FINALE_UNLOCK_SCORE } from "@/lib/gameConstants";
import cloud1 from "@/assets/cloud1.png";
import cloud2 from "@/assets/cloud2.png";

const TRANSITION_MS = 1800;

// ── Decorative parachute pizzas drifting behind the card ──
const PARACHUTES = [
  { left: "8%", top: "12%", size: 56, delay: 0, dur: 9 },
  { left: "82%", top: "18%", size: 64, delay: 1.2, dur: 10 },
  { left: "14%", top: "62%", size: 48, delay: 0.6, dur: 11 },
  { left: "78%", top: "68%", size: 60, delay: 1.8, dur: 9.5 },
  { left: "46%", top: "8%", size: 44, delay: 2.2, dur: 12 },
];

const ParachutePizza = ({ size = 56 }: { size?: number }) => (
  <svg viewBox="0 0 64 84" width={size} height={size * (84 / 64)} aria-hidden>
    {/* parachute */}
    <path
      d="M4 30 Q32 -6 60 30 Z"
      fill="hsl(5, 85%, 55%)"
      stroke="hsl(220, 35%, 18%)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M4 30 Q22 22 22 30" fill="hsl(0, 0%, 100%)" stroke="hsl(220, 35%, 18%)" strokeWidth="2.5" />
    <path d="M42 30 Q42 22 60 30" fill="hsl(0, 0%, 100%)" stroke="hsl(220, 35%, 18%)" strokeWidth="2.5" />
    {/* strings */}
    <line x1="6" y1="32" x2="26" y2="58" stroke="hsl(220, 35%, 18%)" strokeWidth="1.5" />
    <line x1="22" y1="32" x2="30" y2="58" stroke="hsl(220, 35%, 18%)" strokeWidth="1.5" />
    <line x1="42" y1="32" x2="34" y2="58" stroke="hsl(220, 35%, 18%)" strokeWidth="1.5" />
    <line x1="58" y1="32" x2="38" y2="58" stroke="hsl(220, 35%, 18%)" strokeWidth="1.5" />
    {/* pizza slice */}
    <path
      d="M32 58 L20 78 L44 78 Z"
      fill="hsl(45, 95%, 60%)"
      stroke="hsl(220, 35%, 18%)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <circle cx="28" cy="70" r="2" fill="hsl(5, 85%, 50%)" />
    <circle cx="36" cy="73" r="2" fill="hsl(5, 85%, 50%)" />
  </svg>
);

const ConfettiBits = () => (
  <>
    {Array.from({ length: 16 }).map((_, i) => {
      const colors = ["hsl(5, 85%, 55%)", "hsl(45, 95%, 60%)", "hsl(140, 55%, 55%)", "hsl(0, 0%, 100%)"];
      const left = `${(i * 6.7 + 4) % 96}%`;
      const delay = (i % 6) * 0.25;
      const dur = 3 + (i % 4);
      const size = 8 + (i % 3) * 4;
      return (
        <motion.div
          key={i}
          className="absolute rounded-sm"
          style={{
            left,
            top: -20,
            width: size,
            height: size * 0.6,
            background: colors[i % colors.length],
            border: "1.5px solid hsl(220, 35%, 18%)",
          }}
          initial={{ y: -40, rotate: 0, opacity: 0 }}
          animate={{ y: "110vh", rotate: 360, opacity: [0, 1, 1, 0] }}
          transition={{ duration: dur, delay, repeat: Infinity, ease: "linear" }}
        />
      );
    })}
  </>
);

// Bright sky background shared by intro + endcard
const SkyBackdrop = ({ children }: { children?: React.ReactNode }) => (
  <div
    className="absolute inset-0"
    style={{
      background:
        "linear-gradient(180deg, hsl(200, 90%, 78%) 0%, hsl(195, 85%, 70%) 45%, hsl(190, 80%, 80%) 100%)",
    }}
  >
    {/* Soft drifting clouds */}
    <img
      src={cloud1}
      alt=""
      aria-hidden
      decoding="async"
      className="absolute pointer-events-none"
      style={{ top: "10%", left: "6%", width: 180, opacity: 0.85 }}
    />
    <img
      src={cloud2}
      alt=""
      aria-hidden
      decoding="async"
      className="absolute pointer-events-none"
      style={{ top: "22%", right: "8%", width: 150, opacity: 0.75 }}
    />
    <img
      src={cloud1}
      alt=""
      aria-hidden
      decoding="async"
      className="absolute pointer-events-none"
      style={{ bottom: "14%", left: "14%", width: 140, opacity: 0.7 }}
    />
    <img
      src={cloud2}
      alt=""
      aria-hidden
      decoding="async"
      className="absolute pointer-events-none"
      style={{ bottom: "8%", right: "10%", width: 170, opacity: 0.8 }}
    />
    {children}
  </div>
);

const FinaleOverlay = () => {
  const { finalePhase, startFinaleVideo, finishFinaleVideo, closeFinale, totalPizzas, state } =
    usePizzaCounter();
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
    return () => {
      document.body.style.overflow = prev;
    };
  }, [finalePhase]);

  // After the celebratory transition, advance to video
  useEffect(() => {
    if (finalePhase !== "transition") return;
    advancedRef.current = false;
    setVideoFailed(false);
    const t = setTimeout(
      () => {
        if (!advancedRef.current) {
          advancedRef.current = true;
          startFinaleVideo();
        }
      },
      reduced ? 700 : TRANSITION_MS,
    );
    return () => clearTimeout(t);
  }, [finalePhase, reduced, startFinaleVideo]);

  // Cleanup video on unmount/exit
  useEffect(() => {
    if (finalePhase !== "video") return;
    const v = videoRef.current;
    return () => {
      if (v) {
        try {
          v.pause();
          v.removeAttribute("src");
          v.load();
        } catch {}
      }
    };
  }, [finalePhase]);

  if (finalePhase === "idle") return null;

  const currentScore = totalPizzas ?? 0;
  const currentStreak = state?.count ?? 0;

  return (
    <AnimatePresence>
      <motion.div
        key="finale-overlay"
        className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
      >
        {/* ── Transition: FINALE UNLOCKED card ── */}
        {finalePhase === "transition" && (
          <>
            <SkyBackdrop />
            {!reduced && <ConfettiBits />}
            {/* parachute pizzas */}
            {!reduced &&
              PARACHUTES.map((p, i) => (
                <motion.div
                  key={i}
                  className="absolute pointer-events-none"
                  style={{ left: p.left, top: p.top }}
                  initial={{ y: -120, opacity: 0 }}
                  animate={{ y: [0, 14, 0], opacity: 1 }}
                  transition={{
                    y: { duration: p.dur, repeat: Infinity, ease: "easeInOut", delay: p.delay },
                    opacity: { duration: 0.6, delay: p.delay * 0.3 },
                  }}
                >
                  <ParachutePizza size={p.size} />
                </motion.div>
              ))}

            {/* warm yellow glow behind card */}
            <div
              aria-hidden
              className="absolute pointer-events-none"
              style={{
                width: 520,
                height: 520,
                background: "radial-gradient(circle, hsla(45, 100%, 65%, 0.7) 0%, transparent 65%)",
                filter: "blur(20px)",
              }}
            />

            <motion.div
              className="relative z-10 mx-4 max-w-md w-[calc(100%-2rem)]"
              initial={{ scale: reduced ? 1 : 0.5, opacity: 0, y: reduced ? 0 : 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={
                reduced
                  ? { duration: 0.3 }
                  : { type: "spring", stiffness: 260, damping: 16, mass: 0.9 }
              }
            >
              <div
                className="relative rounded-[28px] px-6 py-8 sm:px-8 sm:py-10 text-center"
                style={{
                  background: "hsl(0, 0%, 100%)",
                  border: "3px solid hsl(220, 35%, 18%)",
                  boxShadow:
                    "0 10px 0 0 hsl(220, 35%, 18%), 0 22px 50px -10px hsla(220, 60%, 20%, 0.35)",
                }}
              >
                <div
                  className="inline-block px-3 py-1 mb-3 rounded-full text-[10px] sm:text-xs font-display font-bold uppercase tracking-[0.14em]"
                  style={{
                    background: "hsl(45, 95%, 60%)",
                    color: "hsl(220, 35%, 18%)",
                    border: "2px solid hsl(220, 35%, 18%)",
                  }}
                >
                  Bonus Delivery Complete
                </div>
                <h2
                  className="font-display font-bold text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[0.95] uppercase"
                  style={{
                    color: "hsl(5, 85%, 50%)",
                    WebkitTextStroke: "1px hsl(220, 35%, 18%)",
                  }}
                >
                  Finale<br />Unlocked!
                </h2>
                <p
                  className="mt-4 text-sm sm:text-base font-display font-semibold"
                  style={{ color: "hsl(220, 35%, 25%)" }}
                >
                  {FINALE_UNLOCK_SCORE.toLocaleString()} pizzas delivered.
                  <br />
                  Keep climbing the leaderboard.
                </p>
              </div>
            </motion.div>
          </>
        )}

        {/* ── Video phase ── */}
        {finalePhase === "video" && !videoFailed && (
          <div className="absolute inset-0 bg-black">
            <video
              ref={videoRef}
              src={FINALE_VIDEO_URL}
              autoPlay
              muted={isMuted}
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-cover"
              onEnded={finishFinaleVideo}
              onError={() => setVideoFailed(true)}
              onCanPlay={(e) => {
                const v = e.currentTarget;
                v.play().catch(() => {
                  setIsMuted(true);
                  v.muted = true;
                  v.play().catch(() => {});
                });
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
                className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 text-xs font-display font-bold uppercase tracking-wider rounded-full"
                style={{
                  background: "hsl(0, 0%, 100%)",
                  color: "hsl(220, 35%, 18%)",
                  border: "2px solid hsl(220, 35%, 18%)",
                  boxShadow: "0 4px 0 0 hsl(220, 35%, 18%)",
                }}
              >
                🔊 Tap for sound
              </button>
            )}
            <button
              type="button"
              onClick={finishFinaleVideo}
              className="absolute top-4 right-4 px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider rounded-full"
              style={{
                background: "hsl(0, 0%, 100%)",
                color: "hsl(220, 35%, 18%)",
                border: "2px solid hsl(220, 35%, 18%)",
                boxShadow: "0 3px 0 0 hsl(220, 35%, 18%)",
              }}
            >
              Skip ›
            </button>
          </div>
        )}

        {/* ── End card (also serves as video fallback) ── */}
        {(finalePhase === "endcard" || (finalePhase === "video" && videoFailed)) && (
          <>
            <SkyBackdrop />
            {!reduced && <ConfettiBits />}
            {!reduced &&
              PARACHUTES.map((p, i) => (
                <motion.div
                  key={i}
                  className="absolute pointer-events-none"
                  style={{ left: p.left, top: p.top }}
                  animate={{ y: [0, 14, 0] }}
                  transition={{
                    duration: p.dur,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: p.delay,
                  }}
                >
                  <ParachutePizza size={p.size} />
                </motion.div>
              ))}

            {/* warm yellow glow */}
            <div
              aria-hidden
              className="absolute pointer-events-none"
              style={{
                width: 560,
                height: 560,
                background: "radial-gradient(circle, hsla(45, 100%, 65%, 0.75) 0%, transparent 65%)",
                filter: "blur(20px)",
              }}
            />

            <motion.div
              className="relative z-10 mx-4 max-w-lg w-[calc(100%-2rem)]"
              initial={{ opacity: 0, y: reduced ? 0 : 24, scale: reduced ? 1 : 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <div
                className="rounded-[28px] px-6 py-7 sm:px-8 sm:py-9 text-center"
                style={{
                  background: "hsl(0, 0%, 100%)",
                  border: "3px solid hsl(220, 35%, 18%)",
                  boxShadow:
                    "0 10px 0 0 hsl(220, 35%, 18%), 0 22px 50px -10px hsla(220, 60%, 20%, 0.35)",
                }}
              >
                <div
                  className="inline-block px-3 py-1 mb-3 rounded-full text-[10px] sm:text-xs font-display font-bold uppercase tracking-[0.14em]"
                  style={{
                    background: "hsl(140, 55%, 55%)",
                    color: "hsl(0, 0%, 100%)",
                    border: "2px solid hsl(220, 35%, 18%)",
                  }}
                >
                  Finale Unlocked
                </div>
                <h2
                  className="font-display font-bold text-3xl sm:text-5xl tracking-tight leading-[0.95] uppercase"
                  style={{
                    color: "hsl(5, 85%, 50%)",
                    WebkitTextStroke: "1px hsl(220, 35%, 18%)",
                  }}
                >
                  Keep the<br />Party Going
                </h2>
                <p
                  className="mt-4 text-sm sm:text-base font-display font-semibold"
                  style={{ color: "hsl(220, 35%, 25%)" }}
                >
                  You unlocked the finale at {FINALE_UNLOCK_SCORE.toLocaleString()} pizzas.
                  <br />
                  Your score and streak are still alive.
                </p>

                {/* Score / streak status row */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div
                    className="rounded-2xl px-3 py-3"
                    style={{
                      background: "hsl(45, 95%, 88%)",
                      border: "2px solid hsl(220, 35%, 18%)",
                    }}
                  >
                    <div
                      className="text-[10px] font-display font-bold uppercase tracking-[0.12em] opacity-70"
                      style={{ color: "hsl(220, 35%, 18%)" }}
                    >
                      Score
                    </div>
                    <div
                      className="font-display font-bold text-2xl sm:text-3xl tabular-nums"
                      style={{ color: "hsl(220, 35%, 18%)" }}
                    >
                      {currentScore.toLocaleString()}
                    </div>
                  </div>
                  <div
                    className="rounded-2xl px-3 py-3"
                    style={{
                      background: "hsl(200, 85%, 90%)",
                      border: "2px solid hsl(220, 35%, 18%)",
                    }}
                  >
                    <div
                      className="text-[10px] font-display font-bold uppercase tracking-[0.12em] opacity-70"
                      style={{ color: "hsl(220, 35%, 18%)" }}
                    >
                      Streak
                    </div>
                    <div
                      className="font-display font-bold text-2xl sm:text-3xl tabular-nums"
                      style={{ color: "hsl(220, 35%, 18%)" }}
                    >
                      {currentStreak.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                  <PixelButton variant="primary" size="lg" onClick={closeFinale} block>
                    Keep Playing
                  </PixelButton>
                  <PixelButton variant="secondary" size="lg" onClick={closeFinale} block>
                    Explore the Party
                  </PixelButton>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default FinaleOverlay;
