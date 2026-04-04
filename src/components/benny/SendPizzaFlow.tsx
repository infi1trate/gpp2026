import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ExternalLink, ArrowLeft, Heart } from "lucide-react";
import { dough } from "./bennyData";

/* ─── Flow steps ─── */
type PizzaFlowStep = "collect" | "confirm" | "success";

interface SendPizzaFlowProps {
  onBack: () => void;
  onInjectMessage: (text: string) => void;
}

const PIZZA_MESSAGES = [
  "Pizza's on me! 🍕",
  "Enjoy a slice on me! 🎉",
  "Surprise pizza delivery! 🍕❤️",
  "You deserve pizza today!",
  "Sending you the best slice in town!",
];

const SendPizzaFlow = ({ onBack, onInjectMessage }: SendPizzaFlowProps) => {
  const [step, setStep] = useState<PizzaFlowStep>("collect");
  const [recipientName, setRecipientName] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState(PIZZA_MESSAGES[0]);

  const canProceed = recipientName.trim().length > 0 && address.trim().length > 2;

  const handleFindPizza = useCallback(() => {
    if (!canProceed) return;
    setStep("confirm");
  }, [canProceed]);

  const handleOpenMaps = useCallback(() => {
    const query = encodeURIComponent(`pizza near ${address.trim()}`);
    window.open(`https://www.google.com/maps/search/${query}`, "_blank", "noopener");
    setStep("success");
    onInjectMessage(`🍕 I just sent pizza love to ${recipientName}! Looking for the best local spot near their address.`);
  }, [address, recipientName, onInjectMessage]);

  const handleSendAnother = useCallback(() => {
    setStep("collect");
    setRecipientName("");
    setAddress("");
    setMessage(PIZZA_MESSAGES[Math.floor(Math.random() * PIZZA_MESSAGES.length)]);
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* header */}
      <div className="flex items-center gap-3 px-7 pt-5 pb-3">
        <motion.button
          onClick={onBack}
          className="p-2 rounded-full cursor-pointer"
          style={{
            background: dough.surface,
            boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
            borderRadius: 100,
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ArrowLeft size={14} style={{ color: dough.textSecondary }} />
        </motion.button>
        <div>
          <h4 className="text-sm font-bold" style={{ color: dough.textPrimary }}>
            Send Pizza to a Friend
          </h4>
          <p className="text-[11px]" style={{ color: dough.textSecondary }}>
            {step === "collect" && "Who's getting the pizza?"}
            {step === "confirm" && "Ready to find the perfect spot"}
            {step === "success" && "Pizza love sent! 🎉"}
          </p>
        </div>
      </div>

      {/* content */}
      <div className="flex-1 overflow-y-auto px-7 py-4">
        <AnimatePresence mode="wait">
          {step === "collect" && (
            <motion.div
              key="collect"
              className="space-y-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {/* Benny intro message */}
              <div
                className="whitespace-pre-wrap"
                style={{
                  padding: "14px 20px 16px 18px",
                  borderRadius: "26px 26px 26px 10px",
                  background: dough.bubbleBg,
                  color: dough.textPrimary,
                  border: `1px solid ${dough.bubbleBorder}`,
                  boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                  fontSize: "0.925rem",
                  lineHeight: 1.7,
                }}
              >
                Molto bene! Let's send some pizza love. 🍕{"\n\n"}Tell me who's getting the surprise and where they are — I'll help you find the best local spot near them!
              </div>

              {/* form fields */}
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: dough.textSecondary }}>
                    Recipient's name
                  </label>
                  <input
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Marco"
                    className="w-full px-5 py-3.5 text-[14px] outline-none"
                    style={{
                      borderRadius: 20,
                      background: "hsla(36, 35%, 98%, 0.95)",
                      color: dough.textPrimary,
                      boxShadow: `inset 0 2px 6px hsla(36, 30%, 70%, 0.18), ${dough.bubbleHighlight}`,
                    }}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: dough.textSecondary }}>
                    Their city or address
                  </label>
                  <div className="relative">
                    <MapPin
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2"
                      style={{ color: dough.textSecondary }}
                    />
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Brooklyn, NY"
                      className="w-full pl-11 pr-5 py-3.5 text-[14px] outline-none"
                      style={{
                        borderRadius: 20,
                        background: "hsla(36, 35%, 98%, 0.95)",
                        color: dough.textPrimary,
                        boxShadow: `inset 0 2px 6px hsla(36, 30%, 70%, 0.18), ${dough.bubbleHighlight}`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: dough.textSecondary }}>
                    Your message (optional)
                  </label>
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Pizza's on me! 🍕"
                    className="w-full px-5 py-3.5 text-[14px] outline-none"
                    style={{
                      borderRadius: 20,
                      background: "hsla(36, 35%, 98%, 0.95)",
                      color: dough.textPrimary,
                      boxShadow: `inset 0 2px 6px hsla(36, 30%, 70%, 0.18), ${dough.bubbleHighlight}`,
                    }}
                  />
                </div>
              </div>

              {/* CTA */}
              <motion.button
                onClick={handleFindPizza}
                disabled={!canProceed}
                className="w-full py-4 text-[14px] font-bold cursor-pointer disabled:opacity-40 disabled:cursor-default mt-2"
                style={{
                  borderRadius: 100,
                  background: canProceed
                    ? "linear-gradient(135deg, hsl(5, 85%, 52%) 0%, hsl(5, 80%, 46%) 100%)"
                    : dough.surface,
                  color: canProceed ? "hsl(0, 0%, 100%)" : dough.textSecondary,
                  boxShadow: canProceed
                    ? "0 6px 20px hsla(5, 85%, 40%, 0.3), inset 0 1px 2px hsla(0, 0%, 100%, 0.2)"
                    : "none",
                }}
                whileHover={canProceed ? { scale: 1.02, y: -1 } : {}}
                whileTap={canProceed ? { scale: 0.97 } : {}}
              >
                Find local pizza spots 🍕
              </motion.button>
            </motion.div>
          )}

          {step === "confirm" && (
            <motion.div
              key="confirm"
              className="space-y-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {/* summary card */}
              <div
                style={{
                  borderRadius: 24,
                  background: dough.cardBg,
                  border: `1px solid ${dough.cardBorder}`,
                  boxShadow: dough.cardShadow,
                  padding: "20px",
                }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: dough.accent }}>
                  🍕 Pizza Drop Summary
                </p>
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2">
                    <span className="text-sm mt-0.5">👤</span>
                    <div>
                      <p className="text-[11px] font-medium" style={{ color: dough.textSecondary }}>Sending to</p>
                      <p className="text-[14px] font-semibold" style={{ color: dough.textPrimary }}>{recipientName}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-sm mt-0.5">📍</span>
                    <div>
                      <p className="text-[11px] font-medium" style={{ color: dough.textSecondary }}>Near</p>
                      <p className="text-[14px] font-semibold" style={{ color: dough.textPrimary }}>{address}</p>
                    </div>
                  </div>
                  {message && (
                    <div className="flex items-start gap-2">
                      <span className="text-sm mt-0.5">💬</span>
                      <div>
                        <p className="text-[11px] font-medium" style={{ color: dough.textSecondary }}>Your message</p>
                        <p className="text-[14px] italic" style={{ color: dough.textPrimary }}>"{message}"</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* explanation */}
              <div
                className="whitespace-pre-wrap"
                style={{
                  padding: "14px 20px 16px 18px",
                  borderRadius: "26px 26px 26px 10px",
                  background: dough.bubbleBg,
                  color: dough.textPrimary,
                  border: `1px solid ${dough.bubbleBorder}`,
                  boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                  fontSize: "0.9rem",
                  lineHeight: 1.7,
                }}
              >
                I'll open Google Maps with the best local pizza spots near {recipientName}. Pick your favorite, place the order, and tell them it's from you! 🎉
              </div>

              {/* CTA */}
              <motion.button
                onClick={handleOpenMaps}
                className="w-full py-4 text-[14px] font-bold cursor-pointer flex items-center justify-center gap-2 mt-1"
                style={{
                  borderRadius: 100,
                  background: "linear-gradient(135deg, hsl(5, 85%, 52%) 0%, hsl(5, 80%, 46%) 100%)",
                  color: "hsl(0, 0%, 100%)",
                  boxShadow: "0 6px 20px hsla(5, 85%, 40%, 0.3), inset 0 1px 2px hsla(0, 0%, 100%, 0.2)",
                }}
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
              >
                <ExternalLink size={16} />
                Find pizza on Google Maps
              </motion.button>

              {/* edit button */}
              <button
                onClick={() => setStep("collect")}
                className="w-full text-center text-[12px] font-medium py-2 cursor-pointer"
                style={{ color: dough.textSecondary }}
              >
                ← Edit details
              </button>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div
              key="success"
              className="flex flex-col items-center justify-center gap-5 pt-8"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <motion.div
                className="text-6xl"
                animate={{ scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                🍕
              </motion.div>

              <div className="text-center">
                <h4 className="text-lg font-bold mb-1" style={{ color: dough.textPrimary }}>
                  Pizza love sent!
                </h4>
                <p className="text-sm" style={{ color: dough.textSecondary }}>
                  {recipientName} is about to have a great day.
                </p>
              </div>

              <div
                className="text-center"
                style={{
                  padding: "14px 24px",
                  borderRadius: 20,
                  background: dough.cardBg,
                  border: `1px solid ${dough.cardBorder}`,
                  boxShadow: dough.cardShadow,
                }}
              >
                <p className="text-[13px] italic" style={{ color: dough.textPrimary }}>
                  "{message || "Pizza's on me! 🍕"}"
                </p>
                <p className="text-[11px] mt-1" style={{ color: dough.textSecondary }}>
                  — you, to {recipientName}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <motion.button
                  onClick={handleSendAnother}
                  className="px-5 py-2.5 text-[12px] font-semibold cursor-pointer flex items-center gap-1.5"
                  style={{
                    borderRadius: 100,
                    background: dough.accentSoft,
                    color: dough.accentText,
                    border: `1px solid ${dough.accentBorder}`,
                    boxShadow: dough.bubbleHighlight,
                  }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Heart size={13} />
                  Send another
                </motion.button>

                <motion.button
                  onClick={onBack}
                  className="px-5 py-2.5 text-[12px] font-semibold cursor-pointer"
                  style={{
                    borderRadius: 100,
                    background: dough.surface,
                    color: dough.textSecondary,
                    boxShadow: dough.bubbleHighlight,
                  }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.92 }}
                >
                  Back to Benny
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SendPizzaFlow;
