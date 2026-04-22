import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, Loader2, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface NotifyModalProps {
  open: boolean;
  onClose: () => void;
  citySlug: string;
  cityName: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NotifyModal = ({ open, onClose, citySlug, cityName }: NotifyModalProps) => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setEmail("");
      setStatus("idle");
      setErrorMsg("");
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open, citySlug]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed) || trimmed.length > 255) {
      setErrorMsg("Please enter a valid email address");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const { error } = await supabase.functions.invoke("notify-signup", {
        body: { email: trimmed, city_slug: citySlug, city_name: cityName },
      });
      if (error) throw error;
      setStatus("success");
      setTimeout(onClose, 1800);
    } catch (err) {
      console.error("notify signup failed", err);
      setErrorMsg("Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ background: "hsla(var(--foreground) / 0.5)", backdropFilter: "blur(8px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
            className="relative w-full max-w-md rounded-3xl p-7 sm:p-8"
            style={{
              background: "hsla(var(--background) / 0.96)",
              boxShadow: "0 24px 60px hsla(220, 30%, 15%, 0.25)",
              border: "1px solid hsl(var(--border) / 0.4)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center hover:bg-foreground/5 transition-colors"
            >
              <X className="w-4 h-4 text-foreground/60" />
            </button>

            {status === "success" ? (
              <div className="flex flex-col items-center text-center py-4">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
                  style={{ background: "hsl(var(--primary) / 0.12)" }}
                >
                  <Check className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-hub-display text-2xl text-foreground mb-2">
                  You're on the list!
                </h3>
                <p className="font-body text-sm text-muted-foreground">
                  We'll let you know when {cityName} is ready to party. 🍕
                </p>
              </div>
            ) : (
              <>
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "hsl(var(--primary) / 0.1)" }}
                >
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-hub-display text-2xl sm:text-[26px] text-foreground mb-1.5 leading-tight">
                  Get notified about {cityName}
                </h3>
                <p className="font-body text-sm text-muted-foreground mb-5">
                  Drop your email and we'll send party details, RSVP info, and updates straight to your inbox.
                </p>

                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    ref={inputRef}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") setStatus("idle");
                    }}
                    disabled={status === "loading"}
                    maxLength={255}
                    className="w-full h-12 rounded-xl px-4 font-body text-[15px] text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all disabled:opacity-60"
                    style={{
                      background: "hsl(var(--muted) / 0.5)",
                      border: "1px solid hsl(var(--border) / 0.5)",
                    }}
                  />

                  {status === "error" && errorMsg && (
                    <p className="text-xs text-destructive font-body">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="w-full h-12 rounded-xl font-display font-bold text-[14px] inline-flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 disabled:hover:scale-100"
                    style={{
                      background: "hsl(var(--primary))",
                      color: "hsl(var(--primary-foreground))",
                      boxShadow: "0 4px 16px hsla(5, 85%, 50%, 0.25)",
                    }}
                  >
                    {status === "loading" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>Notify Me 🍕</>
                    )}
                  </button>

                  <p className="text-[11px] text-muted-foreground/70 text-center font-body pt-1">
                    No spam. Just pizza updates.
                  </p>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotifyModal;
