import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CountUp } from "@/components/ui/count-up";

export interface Modifier {
  icon: string;
  label: string;
  value: number;
  isMultiplier?: boolean;
  color?: string;
}

interface BonusRewardCardProps {
  title: string;
  titleIcon?: string;
  primaryValue: number;
  primaryLabel?: string;
  modifiers?: Modifier[];
  finalTotal?: number;
  /** 0 = card visible (title+number animate internally), 1+ = modifiers, last+1 = total */
  revealStep: number;
  variant?: "dark" | "light";
}

/* ── Internal stagger delays (seconds) ── */
const TITLE_DELAY = 0.1;
const NUMBER_DELAY = 0.3;
const LABEL_DELAY = 0.7;

const BonusRewardCard: React.FC<BonusRewardCardProps> = ({
  title,
  titleIcon,
  primaryValue,
  primaryLabel = "pizzas",
  modifiers = [],
  finalTotal,
  revealStep,
}) => {
  const showTotal = finalTotal !== undefined && revealStep > modifiers.length;

  return (
    <motion.div
      className="relative flex flex-col items-center gap-2 px-10 sm:px-14 py-8 sm:py-10 rounded-[32px] overflow-hidden"
      style={{
        background: "hsla(210, 30%, 98%, 0.85)",
        backdropFilter: "blur(32px) saturate(1.4)",
        boxShadow:
          "0 16px 64px hsla(210, 40%, 20%, 0.18), 0 4px 16px hsla(210, 40%, 20%, 0.08), inset 0 1px 0 hsla(0, 0%, 100%, 0.7), 0 0 0 1px hsla(210, 30%, 70%, 0.15)",
      }}
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.94, opacity: 0, y: -16 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Soft radial atmosphere */}
      <div
        className="absolute inset-0 pointer-events-none rounded-[32px]"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 30%, hsla(199, 60%, 85%, 0.25) 0%, transparent 70%)",
        }}
      />

      {/* Title */}
      <motion.div
        className="font-hub-display text-sm sm:text-base tracking-[0.2em] uppercase text-center"
        style={{ color: "hsl(var(--foreground) / 0.4)" }}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: TITLE_DELAY, duration: 0.4, ease: "easeOut" }}
      >
        {titleIcon && <span className="mr-1.5">{titleIcon}</span>}
        {title}
      </motion.div>

      {/* Primary stat — single focal point */}
      <div className="flex flex-col items-center mt-1">
        <motion.div
          className="text-6xl sm:text-7xl md:text-8xl font-extrabold tabular-nums leading-none"
          style={{
            color: "hsl(var(--foreground))",
            fontFamily: "Inter, system-ui, sans-serif",
          }}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [0.5, 1.04, 1], opacity: 1 }}
          transition={{
            delay: NUMBER_DELAY,
            duration: 0.7,
            ease: [0.16, 1, 0.3, 1],
            scale: { delay: NUMBER_DELAY, duration: 0.75, times: [0, 0.6, 1] },
          }}
        >
          +<CountUp target={primaryValue} duration={700} />
        </motion.div>

        {/* Label */}
        <motion.div
          className="text-xs sm:text-sm tracking-[0.15em] uppercase mt-1.5 font-medium"
          style={{ color: "hsl(var(--foreground) / 0.35)" }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: LABEL_DELAY, duration: 0.45, ease: "easeOut" }}
        >
          {primaryLabel}
        </motion.div>
      </div>

      {/* Modifier details — restrained, secondary */}
      {modifiers.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <AnimatePresence>
            {modifiers.map((mod, i) => {
              if (revealStep < i + 1) return null;
              return <ModifierBadge key={mod.label} mod={mod} />;
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Final total */}
      <AnimatePresence>
        {showTotal && (
          <motion.div
            className="flex flex-col items-center mt-3 pt-4 w-full"
            style={{ borderTop: "1px solid hsla(210, 20%, 70%, 0.2)" }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="text-xs tracking-[0.2em] uppercase font-medium"
              style={{ color: "hsl(var(--foreground) / 0.35)" }}
            >
              Total Delivered
            </div>
            <div
              className="text-4xl sm:text-5xl tabular-nums font-extrabold mt-1"
              style={{
                color: "hsl(var(--primary))",
                fontFamily: "Inter, system-ui, sans-serif",
              }}
            >
              <CountUp target={finalTotal!} duration={700} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ── Modifier badge — clean, minimal ── */
const ModifierBadge: React.FC<{ mod: Modifier }> = ({ mod }) => {
  return (
    <motion.div
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full"
      style={{
        background: "hsla(210, 20%, 92%, 0.6)",
        border: "1px solid hsla(210, 20%, 80%, 0.3)",
      }}
      initial={{ opacity: 0, scale: 0.7, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className="text-sm leading-none">{mod.icon}</span>
      <span
        className="text-xs font-semibold tracking-wide"
        style={{ color: "hsl(var(--foreground) / 0.55)" }}
      >
        {mod.label}
      </span>
      <span
        className="tabular-nums font-bold text-sm"
        style={{ color: "hsl(var(--foreground) / 0.75)", fontFamily: "Inter, system-ui, sans-serif" }}
      >
        {mod.isMultiplier ? `×${mod.value}` : `+${mod.value.toLocaleString()}`}
      </span>
    </motion.div>
  );
};

export { BonusRewardCard };
