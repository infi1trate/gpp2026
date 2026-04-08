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
  variant = "dark",
}) => {
  const isDark = variant === "dark";

  const cardBg = isDark
    ? "linear-gradient(165deg, hsla(220, 35%, 8%, 0.95) 0%, hsla(240, 30%, 4%, 0.97) 50%, hsla(260, 25%, 6%, 0.95) 100%)"
    : "linear-gradient(165deg, hsla(0, 0%, 100%, 0.96) 0%, hsla(40, 20%, 97%, 0.98) 50%, hsla(0, 0%, 100%, 0.96) 100%)";
  const cardShadow = isDark
    ? "0 12px 64px hsla(0, 0%, 0%, 0.7), 0 0 80px hsla(45, 95%, 57%, 0.15), 0 0 120px hsla(45, 95%, 50%, 0.08), inset 0 1px 0 hsla(0, 0%, 100%, 0.08), 0 0 0 1px hsla(0, 0%, 100%, 0.05)"
    : "0 24px 80px hsla(0, 0%, 0%, 0.25), 0 0 60px hsla(45, 80%, 50%, 0.1), inset 0 1px 0 hsla(0, 0%, 100%, 0.6)";
  const titleColor = isDark
    ? "hsl(var(--pizza-yellow))"
    : "hsl(var(--foreground))";
  const labelColor = isDark
    ? "hsla(0, 0%, 100%, 0.45)"
    : "hsl(var(--foreground) / 0.5)";
  const dividerColor = isDark
    ? "hsla(0, 0%, 100%, 0.08)"
    : "hsla(0, 0%, 0%, 0.08)";

  const showTotal = finalTotal !== undefined && revealStep > modifiers.length;

  return (
    <motion.div
      className="relative flex flex-col items-center gap-2 px-10 sm:px-14 py-8 sm:py-10 rounded-[36px] overflow-hidden"
      style={{ background: cardBg, backdropFilter: "blur(24px)", boxShadow: cardShadow }}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.92, opacity: 0, y: -24 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
    >
      {/* Halo glow behind card content */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isDark
            ? "radial-gradient(ellipse 60% 50% at 50% 35%, hsla(45, 95%, 57%, 0.08) 0%, transparent 70%)"
            : "radial-gradient(ellipse 60% 50% at 50% 35%, hsla(45, 80%, 60%, 0.06) 0%, transparent 70%)",
        }}
      />
      {/* Title — fades in first */}
      <motion.div
        className="font-hub-display text-xl sm:text-2xl md:text-3xl font-bold text-center"
        style={{ color: titleColor }}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: TITLE_DELAY, duration: 0.4, ease: "easeOut" }}
      >
        {titleIcon && <span className="mr-1">{titleIcon}</span>}
        {title}
      </motion.div>

      {/* Primary stat — bounces in after title */}
      <div className="flex flex-col items-center mt-2">
        <motion.div
          className="font-data-xl text-7xl sm:text-8xl md:text-9xl font-extrabold tabular-nums leading-none"
          style={{
            color: "hsla(45, 95%, 57%, 1)",
            textShadow:
              "0 0 32px hsla(45, 95%, 57%, 0.5), 0 0 64px hsla(45, 95%, 57%, 0.25), 0 4px 12px hsla(0, 0%, 0%, 0.4)",
          }}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.3, 1.1, 0.96, 1], opacity: 1 }}
          transition={{
            delay: NUMBER_DELAY,
            duration: 0.8,
            ease: [0.16, 1, 0.3, 1],
            scale: { delay: NUMBER_DELAY, duration: 0.9, times: [0, 0.45, 0.7, 1] },
          }}
        >
          +<CountUp target={primaryValue} duration={700} />
        </motion.div>

        {/* Label — fades in after number settles */}
        <motion.div
          className="font-hub-display text-base sm:text-lg tracking-widest uppercase mt-1"
          style={{ color: labelColor }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: LABEL_DELAY, duration: 0.45, ease: "easeOut" }}
        >
          {primaryLabel}
        </motion.div>
      </div>

      {/* Modifier badges — each scales in sequentially via revealStep */}
      {modifiers.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <AnimatePresence>
            {modifiers.map((mod, i) => {
              if (revealStep < i + 1) return null;
              return <ModifierBadge key={mod.label} mod={mod} isDark={isDark} />;
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Final total — scales in with emphasis */}
      <AnimatePresence>
        {showTotal && (
          <motion.div
            className="flex flex-col items-center mt-3 pt-3 w-full"
            style={{ borderTop: `2px solid ${dividerColor}` }}
            initial={{ opacity: 0, scale: 0.7, y: 12 }}
            animate={{ opacity: 1, scale: [0.7, 1.08, 1], y: 0 }}
            transition={{
              duration: 0.6,
              ease: [0.16, 1, 0.3, 1],
              scale: { duration: 0.7, times: [0, 0.55, 1] },
            }}
          >
            <div
              className="font-hub-display text-base sm:text-lg uppercase tracking-wider"
              style={{ color: labelColor }}
            >
              🏆 Total
            </div>
            <div
              className="font-data-xl text-5xl sm:text-6xl tabular-nums font-extrabold"
              style={{
                color: isDark ? "hsl(var(--pizza-yellow))" : "hsl(var(--primary))",
                textShadow: isDark
                  ? "0 0 24px hsla(45, 95%, 57%, 0.5)"
                  : "0 2px 12px hsla(5, 85%, 50%, 0.3)",
              }}
            >
              <CountUp target={finalTotal!} duration={700} />
            </div>
            <div className="font-display text-xs mt-1" style={{ color: labelColor }}>
              pizzas delivered
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ── Modifier badge (extracted for clarity) ── */
const ModifierBadge: React.FC<{ mod: Modifier; isDark: boolean }> = ({ mod, isDark }) => {
  const gold = "hsla(45, 95%, 57%, 1)";
  const purple = "hsla(270, 70%, 65%, 1)";
  const green = "hsla(145, 65%, 50%, 1)";
  const accentColor =
    mod.color ||
    (mod.isMultiplier && mod.label.toLowerCase().includes("bitcoin")
      ? gold
      : mod.isMultiplier
      ? purple
      : green);
  const bgColor = isDark
    ? accentColor.replace(/,\s*1\)$/, ", 0.12)")
    : accentColor.replace(/,\s*1\)$/, ", 0.1)");
  const borderColor = accentColor.replace(/,\s*1\)$/, ", 0.3)");

  return (
    <motion.div
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full"
      style={{
        background: bgColor,
        border: `1px solid ${borderColor}`,
        boxShadow: `0 0 16px ${accentColor.replace(/,\s*1\)$/, ", 0.2)")}`,
      }}
      initial={{ opacity: 0, scale: 0.4, y: 10 }}
      animate={{ opacity: 1, scale: [0.4, 1.15, 1], y: 0 }}
      transition={{
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
        scale: { duration: 0.55, times: [0, 0.55, 1] },
      }}
    >
      <span className="text-lg leading-none">{mod.icon}</span>
      <span className="font-hub-display text-sm font-bold tracking-wide" style={{ color: accentColor }}>
        {mod.label}
      </span>
      <span className="font-data-lg tabular-nums font-extrabold text-base" style={{ color: accentColor }}>
        {mod.isMultiplier ? `×${mod.value}` : `+${mod.value.toLocaleString()}`}
      </span>
    </motion.div>
  );
};

export { BonusRewardCard };
