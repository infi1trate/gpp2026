import { useState, useCallback, useImperativeHandle, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Multilingual phrase library ──
const PHRASES: string[] = [
  // English
  "thank you!", "yummy", "more please!", "so good", "pizza time",
  "we love this", "delicious!",
  // Spanish
  "¡gracias!", "¡qué rico!", "más pizza!", "¡delicioso!",
  // French
  "merci !", "trop bon", "encore !",
  // Italian
  "grazie!", "buonissimo!", "ancora pizza!",
  // Portuguese
  "obrigado!", "muito bom!", "mais pizza!",
  // German
  "danke!", "lecker!", "noch mehr!",
  // Japanese
  "ありがとう！", "おいしい！", "もっと！",
  // Korean
  "감사합니다!", "맛있어요!", "더 주세요!",
  // Chinese
  "谢谢！", "好吃！", "再来！",
  // Arabic
  "شكراً!", "لذيذ!", "المزيد!",
  // Hindi
  "धन्यवाद!", "स्वादिष्ट!", "और चाहिए!",
];

const RARE_PHRASES = ["AMAZING!", "INCREDIBLE!", "BEST DAY EVER", "🍕🔥🍕"];
const EMOJI_ACCENTS = ["🍕", "😋", "🔥", "❤️"];

const MAX_BUBBLES = 5;
let bubbleIdCounter = 0;

interface Bubble {
  id: number;
  x: number;
  y: number;
  text: string;
  isRare: boolean;
}

export interface GlobeDeliveryBubblesRef {
  trySpawn: (x: number, y: number) => void;
}

let lastPhraseIdx = -1;
function pickPhrase(): { text: string; isRare: boolean } {
  // ~5% chance of rare
  if (Math.random() < 0.05) {
    const t = RARE_PHRASES[Math.floor(Math.random() * RARE_PHRASES.length)];
    return { text: t, isRare: true };
  }
  // ~15% chance of emoji accent appended
  let idx = Math.floor(Math.random() * PHRASES.length);
  if (idx === lastPhraseIdx) idx = (idx + 1) % PHRASES.length;
  lastPhraseIdx = idx;
  let text = PHRASES[idx];
  if (Math.random() < 0.15) {
    text += " " + EMOJI_ACCENTS[Math.floor(Math.random() * EMOJI_ACCENTS.length)];
  }
  return { text, isRare: false };
}

const GlobeDeliveryBubbles = forwardRef<GlobeDeliveryBubblesRef, { active: boolean }>(
  ({ active }, ref) => {
    const [bubbles, setBubbles] = useState<Bubble[]>([]);

    const trySpawn = useCallback(
      (x: number, y: number) => {
        if (!active) return;
        // ~20% spawn rate
        if (Math.random() > 0.20) return;

        const { text, isRare } = pickPhrase();
        // Small random offset so bubble sits near but not exactly at impact
        const offsetX = (Math.random() - 0.5) * 60;
        const offsetY = -20 - Math.random() * 30;

        const bubble: Bubble = {
          id: ++bubbleIdCounter,
          x: x + offsetX,
          y: y + offsetY,
          text,
          isRare,
        };

        setBubbles((prev) => {
          const next = [...prev, bubble];
          // Cap visible bubbles
          return next.length > MAX_BUBBLES ? next.slice(-MAX_BUBBLES) : next;
        });

        // Auto-remove after lifetime
        const lifetime = 1200 + Math.random() * 600; // 1.2–1.8s
        setTimeout(() => {
          setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));
        }, lifetime);
      },
      [active],
    );

    useImperativeHandle(ref, () => ({ trySpawn }), [trySpawn]);

    return (
      <div className="fixed inset-0 z-[165] pointer-events-none" aria-hidden>
        <AnimatePresence>
          {bubbles.map((b) => (
            <motion.div
              key={b.id}
              className="absolute pointer-events-none select-none"
              style={{ left: b.x, top: b.y }}
              initial={{ opacity: 0, scale: 0.5, y: 0 }}
              animate={{
                opacity: [0, 1, 1, 0],
                scale: b.isRare ? [0.5, 1.15, 1.08, 0.9] : [0.5, 1.05, 1, 0.9],
                y: [0, -6, -14, -24],
                rotate: [0, -1.5, 1.5, 0],
              }}
              exit={{ opacity: 0, scale: 0.7, y: -30 }}
              transition={{
                duration: 1.5,
                ease: "easeOut",
                times: [0, 0.12, 0.65, 1],
              }}
            >
              <div
                className="relative px-2.5 py-1 rounded-lg whitespace-nowrap"
                style={{
                  background: "hsla(40, 30%, 97%, 0.94)",
                  color: "hsl(var(--foreground))",
                  boxShadow:
                    "0 2px 10px hsla(0, 0%, 0%, 0.10), 0 0 0 1px hsla(0, 0%, 0%, 0.04)",
                  fontSize: b.isRare ? "13px" : "11px",
                  fontWeight: 700,
                  fontFamily:
                    "'Hub 191', 'Fredoka', 'Inter', system-ui, sans-serif",
                  letterSpacing: "0.01em",
                }}
              >
                {b.text}
                {/* Tail pointing down toward surface */}
                <span
                  className="absolute"
                  style={{
                    bottom: "-4px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 0,
                    height: 0,
                    borderLeft: "4px solid transparent",
                    borderRight: "4px solid transparent",
                    borderTop: "4px solid hsla(40, 30%, 97%, 0.94)",
                  }}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    );
  },
);

GlobeDeliveryBubbles.displayName = "GlobeDeliveryBubbles";

export default GlobeDeliveryBubbles;
