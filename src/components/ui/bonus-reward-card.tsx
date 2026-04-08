import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CountUp } from "@/components/ui/count-up";

/**
 * Unified arcade reward card for all bonus end-states.
 *
 * Structure:
 * 1. Large primary reward number (dominates)
 * 2. Bonus label
 * 3. Animated modifier stack (each modifier slides in sequentially)
 * 4. Final total (scales in at end)
 * 5. Exit animation handled by parent AnimatePresence
 */

export interface Modifier {
  icon: string;
  label: string;
  value: number;
  /** If true, render as multiplier (×N) instead of +N */
  isMultiplier?: boolean;
  /** Accent color override (HSL string) */
  color?: string;
}

interface BonusRewardCardProps {
  /** Title shown above the primary number */
  title: string;
  /** Emoji/icon before title */
  titleIcon?: string;
  /** The big reward number */
  primaryValue: number;
  /** Label under the primary number */
  primaryLabel?: string;
  /** Sequential modifier rows */
  modifiers?: Modifier[];
  /** Final total (shown after modifiers) */
  finalTotal?: number;
  /** Current reveal step (0 = only primary, 1+ = modifiers, last+1 = total) */
  revealStep: number;
  /** Dark mode card (for blast) vs light (for skydrop) */
  variant?: "dark" | "light";
}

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
    ? "hsla(220, 30%, 6%, 0.88)"
    : "hsla(0, 0%, 100%, 0.94)";
  const cardShadow = isDark
    ? "0 8px 48px hsla(0, 0%, 0%, 0.5), 0 0 40px hsla(45, 95%, 57%, 0.2), 0 0 0 1px hsla(0, 0%, 100%, 0.06)"
    : "0 20px 60px hsla(0, 0%, 0%, 0.2)";
  const titleColor = isDark
    ? "hsl(var(--pizza-yellow))"
    : "hsl(var(--foreground))";
  const primaryColor = isDark
    ? "hsla(0, 0%, 100%, 0.95)"
    : "hsl(var(--primary))";
  const labelColor = isDark
    ? "hsla(0, 0%, 100%, 0.45)"
    : "hsl(var(--foreground) / 0.5)";
  const dividerColor = isDark
    ? "hsla(0, 0%, 100%, 0.08)"
    : "hsla(0, 0%, 0%, 0.08)";
  const modDefaultColor = isDark
    ? "hsla(0, 0%, 100%, 0.7)"
    : "hsl(var(--foreground) / 0.7)";

  const showTotal = finalTotal !== undefined && revealStep > modifiers.length;

  return (
    <motion.div
      className="flex flex-col items-center gap-2 px-10 sm:px-14 py-8 sm:py-10 rounded-[32px]"
      style={{
        background: cardBg,
        backdropFilter: "blur(20px)",
        boxShadow: cardShadow,
      }}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0, y: -20 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Title */}
      <div
        className="font-hub-display text-xl sm:text-2xl md:text-3xl font-bold text-center"
        style={{ color: titleColor }}
      >
        {titleIcon && <span className="mr-1">{titleIcon}</span>}
        {title}
      </div>

      {/* Primary stat – hero reward number */}
      <div className="flex flex-col items-center mt-2">
        <motion.div
          className="font-data-xl text-7xl sm:text-8xl md:text-9xl font-extrabold tabular-nums leading-none"
          style={{
            color: "hsla(45, 95%, 57%, 1)",
            textShadow:
              "0 0 32px hsla(45, 95%, 57%, 0.5), 0 0 64px hsla(45, 95%, 57%, 0.25), 0 4px 12px hsla(0, 0%, 0%, 0.4)",
          }}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 1.08, 0.97, 1], opacity: 1 }}
          transition={{
            duration: 0.7,
            ease: [0.16, 1, 0.3, 1],
            scale: { duration: 0.8, times: [0, 0.5, 0.75, 1] },
          }}
        >
          +<CountUp target={primaryValue} duration={600} />
        </motion.div>
        <motion.div
          className="font-hub-display text-base sm:text-lg tracking-widest uppercase mt-1"
          style={{ color: labelColor }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          {primaryLabel}
        </motion.div>
      </div>

      {/* Modifier stack – badge style with staggered scale-in */}
      {modifiers.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <AnimatePresence>
            {modifiers.map((mod, i) => {
              if (revealStep < i + 1) return null;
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
                  key={mod.label}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full"
                  style={{
                    background: bgColor,
                    border: `1px solid ${borderColor}`,
                    boxShadow: `0 0 16px ${accentColor.replace(/,\s*1\)$/, ", 0.2)")}`,
                  }}
                  initial={{ opacity: 0, scale: 0.5, y: 8 }}
                  animate={{ opacity: 1, scale: [0.5, 1.12, 1], y: 0 }}
                  transition={{
                    duration: 0.4,
                    ease: [0.16, 1, 0.3, 1],
                    scale: { duration: 0.5, times: [0, 0.6, 1] },
                  }}
                >
                  <span className="text-lg leading-none">{mod.icon}</span>
                  <span
                    className="font-hub-display text-sm font-bold tracking-wide"
                    style={{ color: accentColor }}
                  >
                    {mod.label}
                  </span>
                  <span
                    className="font-data-lg tabular-nums font-extrabold text-base"
                    style={{ color: accentColor }}
                  >
                    {mod.isMultiplier
                      ? `×${mod.value}`
                      : `+${mod.value.toLocaleString()}`}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Final total */}
      <AnimatePresence>
        {showTotal && (
          <motion.div
            className="flex flex-col items-center mt-3 pt-3 w-full"
            style={{ borderTop: `2px solid ${dividerColor}` }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: [0.8, 1.06, 1] }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div
              className="font-hub-display text-base sm:text-lg uppercase tracking-wider"
              style={{ color: labelColor }}
            >
              🏆 Total
            </div>
            <div
              className="font-data-xl text-5xl sm:text-6xl tabular-nums"
              style={{
                color: isDark ? "hsl(var(--pizza-yellow))" : "hsl(var(--primary))",
                textShadow: isDark
                  ? "0 0 24px hsla(45, 95%, 57%, 0.5)"
                  : "0 2px 12px hsla(5, 85%, 50%, 0.3)",
              }}
            >
              <CountUp target={finalTotal!} duration={700} />
            </div>
            <div
              className="font-display text-xs mt-1"
              style={{ color: labelColor }}
            >
              pizzas delivered
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export { BonusRewardCard };
