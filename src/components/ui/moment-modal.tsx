import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * MomentModal — high-impact event overlay.
 * Full-screen overlay with unified glass card.
 * No close button by default — typically auto-dismisses.
 * Animation: scale 0.96→1 + fade, 260ms ease-out.
 */

interface MomentModalProps {
  open: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  className?: string;
  /** If true, clicking the backdrop closes the modal */
  dismissOnBackdrop?: boolean;
  /** z-index override (default 70) */
  zIndex?: number;
}

const MomentModal: React.FC<MomentModalProps> = ({
  open,
  onClose,
  children,
  className,
  dismissOnBackdrop = false,
  zIndex = 70,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center"
          style={{ zIndex }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0"
            style={{ background: "hsla(220, 20%, 10%, 0.22)" }}
            onClick={dismissOnBackdrop ? onClose : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />

          {/* Outer shell */}
          <motion.div
            className={cn(
              "relative w-full max-w-sm mx-4",
              className,
            )}
            style={{
              borderRadius: "var(--radius-modal)",
              background: "hsla(var(--glass-bg))",
              backdropFilter: "blur(28px)",
              WebkitBackdropFilter: "blur(28px)",
              border: "1px solid hsla(var(--glass-border))",
              boxShadow: "var(--glass-shadow)",
              padding: "6px",
            }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 340, damping: 22, mass: 0.8 }}
          >
            {/* Inner content panel */}
            <div
              className="p-6 sm:p-8 flex flex-col items-center text-center"
              style={{
                borderRadius: "var(--radius-modal-inner)",
                background: "hsla(0, 0%, 100%, 0.5)",
                border: "1px solid hsla(0, 0%, 100%, 0.6)",
              }}
            >
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export { MomentModal };
