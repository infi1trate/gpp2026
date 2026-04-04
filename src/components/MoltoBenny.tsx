import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send } from "lucide-react";
import bennyDefault from "@/assets/benny-default.png";
import bennyChat from "@/assets/benny-chat.png";
import { useIsMobile } from "@/hooks/use-mobile";

/* ─── typing indicator phrases ─── */
const TYPING_PHRASES = [
  "Benny is kneading an answer…",
  "Consulting the pizza archives…",
  "Adding extra mozzarella…",
  "Warming up the oven…",
  "Tossing dough thoughtfully…",
];

/* ─── preset chips ─── */
const PRESET_CHIPS = [
  "What is PizzaDAO?",
  "When is the Global Pizza Party?",
  "Why did Bitcoin Pizza Day start?",
  "What are Rare Pizzas?",
  "How do I host a party?",
  "How do I get involved?",
  "Why pizza?",
  "Tell me the lore",
];

const WELCOME_MESSAGE =
  "Molto bene. I'm Benny. Ask me about PizzaDAO, Bitcoin Pizza Day, Rare Pizzas, the Global Pizza Party, or pizza culture.";

/* ─── types ─── */
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

let msgId = 0;
const nextId = () => `msg-${++msgId}`;

/* ─── component ─── */
const MoltoBenny = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [typingPhrase, setTypingPhrase] = useState(TYPING_PHRASES[0]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();

  /* auto-scroll */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  /* focus input on open */
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 400);
  }, [open]);

  /* placeholder send */
  const send = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      const userMsg: ChatMessage = { id: nextId(), role: "user", content: text.trim() };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setTyping(true);
      setTypingPhrase(TYPING_PHRASES[Math.floor(Math.random() * TYPING_PHRASES.length)]);

      // placeholder response
      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            content: "Great question! I'm still warming up the oven — full answers coming soon. 🍕",
          },
        ]);
      }, 1800 + Math.random() * 1200);
    },
    [],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const showChips = messages.length <= 1 && !typing;

  return (
    <>
      {/* ─── LAUNCHER ─── */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            onClick={() => setOpen(true)}
            className="fixed z-[9998] cursor-pointer"
            style={{
              bottom: isMobile ? 24 : 28,
              right: isMobile ? 18 : 28,
              width: isMobile ? 64 : 72,
              height: isMobile ? 64 : 72,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
              y: [0, -4, 0, -2, 0],
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              scale: { type: "spring", stiffness: 400, damping: 20 },
              y: { duration: 4, repeat: Infinity, repeatDelay: 8, ease: "easeInOut" },
            }}
            aria-label="Open Molto Benny assistant"
          >
            {/* glow pulse */}
            <span
              className="absolute inset-0 rounded-full animate-pulse"
              style={{
                background: "radial-gradient(circle, hsla(5, 85%, 50%, 0.25) 0%, transparent 70%)",
                animationDuration: "15s",
              }}
            />
            <img
              src={bennyDefault}
              alt="Molto Benny"
              className="w-full h-full rounded-full object-cover"
              style={{
                boxShadow:
                  "0 6px 24px hsla(5, 85%, 30%, 0.35), 0 2px 8px hsla(0, 0%, 0%, 0.12)",
                border: "3px solid hsla(0, 0%, 100%, 0.9)",
              }}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ─── CHAT PANEL ─── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            className="fixed z-[9999]"
            style={
              isMobile
                ? { inset: 0 }
                : { bottom: 24, right: 28, width: 480, height: "min(680px, calc(100vh - 48px))" }
            }
            initial={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.92, y: 30 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.92, y: 30 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          >
            <div
              className="flex flex-col w-full h-full overflow-hidden"
              style={{
                borderRadius: isMobile ? "20px 20px 0 0" : 28,
                background: "hsl(40, 30%, 96%)",
                boxShadow:
                  "0 16px 64px hsla(0, 0%, 0%, 0.18), 0 4px 16px hsla(0, 0%, 0%, 0.08)",
                border: "1px solid hsla(40, 30%, 88%, 0.7)",
              }}
            >
              {/* ── HEADER ── */}
              <div
                className="relative flex items-center gap-3 px-5 pt-5 pb-4 shrink-0"
                style={{
                  borderBottom: "1px solid hsla(40, 20%, 85%, 0.6)",
                  background: "linear-gradient(180deg, hsl(40, 35%, 97%) 0%, hsl(40, 30%, 96%) 100%)",
                }}
              >
                <img
                  src={bennyChat}
                  alt="Molto Benny"
                  className="shrink-0 rounded-2xl object-cover"
                  style={{ width: 64, height: 64, border: "2px solid hsla(0, 0%, 100%, 0.8)" }}
                />
                <div className="flex-1 min-w-0">
                  <h3
                    className="font-display text-lg font-bold leading-tight"
                    style={{ color: "hsl(220, 30%, 15%)" }}
                  >
                    Molto Benny
                  </h3>
                  <p className="text-xs font-medium" style={{ color: "hsl(5, 85%, 50%)" }}>
                    PizzaDAO's pizza-powered guide
                  </p>
                  <p className="text-[10px] mt-0.5 leading-snug" style={{ color: "hsl(220, 15%, 50%)" }}>
                    Ask me about PizzaDAO, Bitcoin Pizza Day, Rare Pizzas, the Global Pizza Party, or pizza culture.
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="absolute top-3 right-3 p-1.5 rounded-full transition-colors"
                  style={{ background: "hsla(0, 0%, 0%, 0.06)" }}
                  aria-label="Close"
                >
                  <X size={18} style={{ color: "hsl(220, 15%, 40%)" }} />
                </button>
              </div>

              {/* ── MESSAGES ── */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className="max-w-[82%] px-4 py-2.5 text-sm leading-relaxed"
                      style={
                        m.role === "assistant"
                          ? {
                              borderRadius: "18px 18px 18px 6px",
                              background: "hsla(0, 0%, 100%, 0.75)",
                              color: "hsl(220, 30%, 15%)",
                              border: "1px solid hsla(40, 20%, 85%, 0.5)",
                            }
                          : {
                              borderRadius: "18px 18px 6px 18px",
                              background: "hsl(5, 85%, 50%)",
                              color: "hsl(0, 0%, 100%)",
                            }
                      }
                    >
                      {m.content}
                    </div>
                  </div>
                ))}

                {/* typing */}
                {typing && (
                  <div className="flex justify-start">
                    <motion.div
                      className="px-4 py-2.5 text-sm italic"
                      style={{
                        borderRadius: "18px 18px 18px 6px",
                        background: "hsla(0, 0%, 100%, 0.75)",
                        color: "hsl(220, 15%, 50%)",
                        border: "1px solid hsla(40, 20%, 85%, 0.5)",
                      }}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {typingPhrase}
                    </motion.div>
                  </div>
                )}

                {/* preset chips */}
                {showChips && (
                  <motion.div
                    className="flex flex-wrap gap-2 pt-2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {PRESET_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => send(chip)}
                        className="px-3.5 py-1.5 text-xs font-medium rounded-full transition-all hover:scale-[1.04] active:scale-95 cursor-pointer"
                        style={{
                          background: "hsla(5, 85%, 50%, 0.08)",
                          color: "hsl(5, 75%, 40%)",
                          border: "1px solid hsla(5, 85%, 50%, 0.18)",
                        }}
                      >
                        {chip}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* ── INPUT ── */}
              <form
                onSubmit={handleSubmit}
                className="shrink-0 flex items-center gap-2 px-4 pb-4 pt-2"
                style={{ borderTop: "1px solid hsla(40, 20%, 85%, 0.5)" }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Benny about pizza, parties, or lore…"
                  className="flex-1 px-4 py-3 text-sm rounded-2xl outline-none"
                  style={{
                    background: "hsla(0, 0%, 100%, 0.7)",
                    color: "hsl(220, 30%, 15%)",
                    border: "1.5px solid hsla(40, 20%, 85%, 0.6)",
                  }}
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="shrink-0 p-3 rounded-2xl transition-all hover:scale-105 active:scale-95 disabled:opacity-40 cursor-pointer"
                  style={{
                    background: "hsl(5, 85%, 50%)",
                    color: "hsl(0, 0%, 100%)",
                    boxShadow: "0 3px 10px hsla(5, 85%, 40%, 0.3)",
                  }}
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MoltoBenny;
