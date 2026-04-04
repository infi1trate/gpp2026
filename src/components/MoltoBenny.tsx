import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send } from "lucide-react";
import bennyDefault from "@/assets/benny-default.png";
import bennyChat from "@/assets/benny-chat.png";
import { useIsMobile } from "@/hooks/use-mobile";

/* ─── typing indicator phrases ─── */
const TYPING_PHRASES = [
  "kneading an answer…",
  "checking the pizza archives…",
  "adding extra cheese…",
  "thinking with my third eye…",
  "warming up the oven…",
  "tossing the dough of knowledge…",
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

const BENNY_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/benny-chat`;

/* ─── off-topic detection ─── */
const OFF_TOPIC_HINTS = [
  "outside my pizza jurisdiction",
  "only licensed in pizza",
  "dough-brain isn't wired",
  "not in my pizza wheelhouse",
  "beyond my pizza expertise",
];
function looksOffTopic(text: string): boolean {
  const lower = text.toLowerCase();
  return OFF_TOPIC_HINTS.some((h) => lower.includes(h));
}

/* ─── types ─── */
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  offTopic?: boolean;
}

let msgId = 0;
const nextId = () => `msg-${++msgId}`;

/* ─── streaming helper ─── */
async function streamBennyChat({
  messages, onDelta, onDone, onError,
}: {
  messages: { role: string; content: string }[];
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (err: string) => void;
}) {
  try {
    const resp = await fetch(BENNY_CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ messages }),
    });
    if (!resp.ok) {
      const body = await resp.json().catch(() => ({}));
      onError(body.error || "Benny's having a moment. Try again!");
      return;
    }
    if (!resp.body) { onError("No response stream."); return; }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let idx: number;
      while ((idx = buffer.indexOf("\n")) !== -1) {
        let line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;
        const json = line.slice(6).trim();
        if (json === "[DONE]") { onDone(); return; }
        try {
          const p = JSON.parse(json);
          const c = p.choices?.[0]?.delta?.content as string | undefined;
          if (c) onDelta(c);
        } catch {
          buffer = line + "\n" + buffer;
          break;
        }
      }
    }
    for (let raw of buffer.split("\n")) {
      if (!raw) continue;
      if (raw.endsWith("\r")) raw = raw.slice(0, -1);
      if (!raw.startsWith("data: ")) continue;
      const json = raw.slice(6).trim();
      if (json === "[DONE]") continue;
      try {
        const p = JSON.parse(json);
        const c = p.choices?.[0]?.delta?.content as string | undefined;
        if (c) onDelta(c);
      } catch { /* ignore */ }
    }
    onDone();
  } catch (e) {
    onError(e instanceof Error ? e.message : "Connection failed.");
  }
}

/* ─── rotating typing phrase hook ─── */
function useRotatingPhrase(active: boolean) {
  const [phrase, setPhrase] = useState(TYPING_PHRASES[0]);
  useEffect(() => {
    if (!active) return;
    setPhrase(TYPING_PHRASES[Math.floor(Math.random() * TYPING_PHRASES.length)]);
    const iv = setInterval(() => {
      setPhrase((prev) => {
        let next: string;
        do { next = TYPING_PHRASES[Math.floor(Math.random() * TYPING_PHRASES.length)]; } while (next === prev && TYPING_PHRASES.length > 1);
        return next;
      });
    }, 2800);
    return () => clearInterval(iv);
  }, [active]);
  return phrase;
}

/* ═══════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════ */
const MoltoBenny = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [launcherHovered, setLauncherHovered] = useState(false);
  const typingPhrase = useRotatingPhrase(showTyping);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, showTyping]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 400);
  }, [open]);

  const send = useCallback((text: string) => {
    if (!text.trim() || isStreaming) return;
    const trimmed = text.trim();
    const userMsg: ChatMessage = { id: nextId(), role: "user", content: trimmed };
    const assistantId = nextId();

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);
    setShowTyping(true);

    const apiMessages = [...messages, userMsg]
      .filter((m) => m.content !== WELCOME_MESSAGE || m.role !== "assistant")
      .map(({ role, content }) => ({ role, content }));

    let full = "";
    let created = false;

    streamBennyChat({
      messages: apiMessages,
      onDelta: (chunk) => {
        if (showTyping) setShowTyping(false);
        full += chunk;
        const snap = full;
        setMessages((prev) => {
          if (!created) {
            created = true;
            return [...prev, { id: assistantId, role: "assistant", content: snap }];
          }
          return prev.map((m) => (m.id === assistantId ? { ...m, content: snap } : m));
        });
      },
      onDone: () => {
        setIsStreaming(false);
        setShowTyping(false);
        if (looksOffTopic(full)) {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, offTopic: true } : m)),
          );
        }
      },
      onError: (err) => {
        setIsStreaming(false);
        setShowTyping(false);
        setMessages((prev) => [
          ...prev,
          { id: created ? assistantId : nextId(), role: "assistant", content: err || "Benny's oven malfunctioned. Give it another try! 🍕" },
        ]);
      },
    });
  }, [messages, isStreaming, showTyping]);

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); send(input); };
  const showChips = messages.length <= 1 && !isStreaming;

  /* ─── doughy color palette ─── */
  const dough = {
    bg: "hsl(36, 40%, 95%)",
    surface: "hsla(36, 35%, 92%, 0.6)",
    bubbleBg: "hsla(36, 30%, 98%, 0.85)",
    bubbleBorder: "hsla(36, 25%, 88%, 0.5)",
    textPrimary: "hsl(220, 30%, 15%)",
    textSecondary: "hsl(220, 15%, 50%)",
    accent: "hsl(5, 85%, 50%)",
    accentSoft: "hsla(5, 85%, 50%, 0.08)",
    accentBorder: "hsla(5, 85%, 50%, 0.18)",
    accentText: "hsl(5, 75%, 40%)",
    insetShadow: "inset 0 2px 8px hsla(36, 30%, 70%, 0.15)",
    panelShadow: "0 20px 80px hsla(0, 0%, 0%, 0.16), 0 6px 20px hsla(0, 0%, 0%, 0.06)",
  };

  return (
    <>
      {/* ─── LAUNCHER ─── */}
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            onClick={() => setOpen(true)}
            onMouseEnter={() => setLauncherHovered(true)}
            onMouseLeave={() => setLauncherHovered(false)}
            className="fixed z-[9998] cursor-pointer overflow-visible"
            style={{
              bottom: isMobile ? 24 : 28,
              right: isMobile ? 18 : 28,
              width: isMobile ? 64 : 72,
              height: isMobile ? 64 : 72,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, y: [0, -5, 0, -3, 0] }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              scale: { type: "spring", stiffness: 400, damping: 20 },
              y: { duration: 5, repeat: Infinity, repeatDelay: 7, ease: "easeInOut" },
            }}
            whileHover={{ scale: 1.08, y: -3 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Open Molto Benny assistant"
          >
            <motion.span
              className="absolute inset-[-6px] rounded-full"
              style={{ background: "radial-gradient(circle, hsla(5, 85%, 50%, 0.22) 0%, transparent 70%)" }}
              animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.08, 1] }}
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            />
            <AnimatePresence mode="wait">
              <motion.img
                key={launcherHovered ? "chat" : "default"}
                src={launcherHovered ? bennyChat : bennyDefault}
                alt="Molto Benny"
                className={`relative ${launcherHovered ? "object-contain" : "rounded-full object-cover"}`}
                style={{
                  width: launcherHovered ? "140%" : "100%",
                  height: launcherHovered ? "140%" : "100%",
                  margin: launcherHovered ? "-20%" : 0,
                  boxShadow: launcherHovered ? "none" : "0 6px 24px hsla(5, 85%, 30%, 0.35), 0 2px 8px hsla(0, 0%, 0%, 0.12)",
                }}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.2 }}
              />
            </AnimatePresence>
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
                : { bottom: 24, right: 28, width: 420, height: "min(680px, calc(100vh - 48px))" }
            }
            initial={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.92, y: 30 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.94, y: 20 }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 22,
              mass: 0.8,
            }}
          >
            <div
              className="flex flex-col w-full h-full overflow-hidden"
              style={{
                borderRadius: isMobile ? "32px 32px 0 0" : 32,
                background: dough.bg,
                boxShadow: dough.panelShadow,
                border: "1.5px solid hsla(36, 30%, 88%, 0.6)",
              }}
            >
              {/* ── HEADER ZONE ── */}
              <motion.div
                className="relative flex flex-col items-center pt-8 pb-2 px-8 shrink-0 overflow-visible"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04, duration: 0.25, ease: "easeOut" }}
              >
                {/* warm glow behind avatar */}
                <motion.div
                  className="absolute rounded-full"
                  style={{
                    width: 160,
                    height: 160,
                    top: 12,
                    background: "radial-gradient(circle, hsla(36, 60%, 80%, 0.45) 0%, hsla(5, 85%, 50%, 0.08) 50%, transparent 75%)",
                    filter: "blur(6px)",
                  }}
                  animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0.85, 0.6] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* avatar — oversized, overlapping into chat body */}
                <motion.img
                  src={bennyChat}
                  alt="Molto Benny"
                  className="object-contain relative"
                  style={{
                    width: 140,
                    height: 140,
                    marginBottom: -18,
                    zIndex: 2,
                    filter: "drop-shadow(0 8px 20px hsla(5, 85%, 30%, 0.18))",
                  }}
                  initial={{ scale: 0.7, y: 20 }}
                  animate={{ scale: 1, y: [0, -4, 0] }}
                  transition={{
                    scale: { type: "spring", stiffness: 300, damping: 18 },
                    y: { duration: 4, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" },
                  }}
                  whileHover={{ scale: 1.06, rotate: [0, -2, 2, 0] }}
                />

                <h3
                  className="font-display text-2xl font-bold mt-5 leading-tight tracking-wide relative"
                  style={{ color: dough.textPrimary, zIndex: 1 }}
                >
                  Molto Benny
                </h3>
                <p
                  className="text-sm font-semibold mt-1.5 tracking-wide relative"
                  style={{ color: dough.accent, zIndex: 1 }}
                >
                  Pizza-powered guide
                </p>
                <p
                  className="text-xs mt-2 mb-1 tracking-wide relative"
                  style={{ color: dough.textSecondary, zIndex: 1 }}
                >
                  Ask me about pizza, parties, or lore
                </p>

                {/* close button */}
                <button
                  onClick={() => setOpen(false)}
                  className="absolute top-4 right-4 p-2.5 rounded-full transition-colors hover:bg-black/10 cursor-pointer"
                  style={{
                    background: dough.surface,
                    boxShadow: dough.insetShadow,
                    zIndex: 3,
                  }}
                  aria-label="Close"
                >
                  <X size={16} style={{ color: dough.textSecondary }} />
                </button>
              </motion.div>

              {/* ── CONVERSATION ZONE ── */}
              <motion.div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-7 py-6 space-y-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
              >
                {messages.map((m, i) => (
                  <motion.div
                    key={m.id}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    initial={{ opacity: 0, y: 14, scale: 0.93 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 340,
                      damping: 20,
                      delay: i === 0 ? 0.3 : 0,
                    }}
                  >
                    <div className="flex items-end gap-2 max-w-[85%]">
                      {m.role === "assistant" && m.offTopic && (
                        <motion.span
                          className="text-lg shrink-0 mb-1"
                          animate={{ rotate: [0, -8, 8, -6, 4, 0] }}
                          transition={{ duration: 0.6, ease: "easeInOut" }}
                        >
                          🍕
                        </motion.span>
                      )}
                      <div
                        className="whitespace-pre-wrap"
                        style={
                          m.role === "assistant"
                            ? {
                                padding: "14px 20px 16px 18px",
                                borderRadius: "26px 26px 26px 10px",
                                background: dough.bubbleBg,
                                color: dough.textPrimary,
                                border: `1px solid ${dough.bubbleBorder}`,
                                boxShadow: dough.insetShadow,
                                fontSize: "0.938rem",
                                lineHeight: 1.7,
                              }
                            : {
                                padding: "12px 20px 14px 18px",
                                borderRadius: "26px 26px 10px 26px",
                                background: "hsl(5, 75%, 52%)",
                                color: "hsl(0, 0%, 100%)",
                                boxShadow: "0 4px 14px hsla(5, 85%, 40%, 0.2)",
                                fontSize: "0.938rem",
                                lineHeight: 1.7,
                              }
                        }
                      >
                        {m.content}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {/* typing indicator */}
                <AnimatePresence>
                  {showTyping && (
                    <motion.div
                      className="flex justify-start"
                      initial={{ opacity: 0, y: 12, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ type: "spring", stiffness: 350, damping: 22 }}
                    >
                      <div
                        className="flex items-center gap-3 italic"
                        style={{
                          padding: "14px 20px 14px 18px",
                          borderRadius: "26px 26px 26px 10px",
                          background: dough.bubbleBg,
                          color: dough.textSecondary,
                          border: `1px solid ${dough.bubbleBorder}`,
                          boxShadow: dough.insetShadow,
                          fontSize: "0.875rem",
                          lineHeight: 1.6,
                        }}
                      >
                        <span className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <motion.span
                              key={i}
                              className="inline-block w-2 h-2 rounded-full"
                              style={{ background: dough.accent }}
                              animate={{ y: [0, -5, 0] }}
                              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                            />
                          ))}
                        </span>
                        <motion.span
                          key={typingPhrase}
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          {typingPhrase}
                        </motion.span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* floating suggestion pills */}
                {showChips && (
                  <div className="flex flex-wrap gap-3 pt-4 pb-1 justify-center">
                    {PRESET_CHIPS.map((chip, i) => {
                      const rotation = [1.2, -0.8, 1.5, -1.1, 0.7, -1.4, 0.9, -0.6][i] || 0;
                      return (
                        <motion.button
                          key={chip}
                          onClick={() => send(chip)}
                          className="px-5 py-2.5 text-[13px] font-medium cursor-pointer"
                          style={{
                            borderRadius: 100,
                            background: "hsla(30, 50%, 94%, 0.85)",
                            color: dough.accentText,
                            border: "1px solid hsla(30, 35%, 88%, 0.6)",
                            boxShadow: "0 2px 8px hsla(30, 30%, 70%, 0.12)",
                          }}
                          initial={{ opacity: 0, y: 18, scale: 0.88, rotate: rotation * 2 }}
                          animate={{
                            opacity: 1,
                            y: [0, -2, 0],
                            scale: 1,
                            rotate: rotation,
                          }}
                          transition={{
                            opacity: { duration: 0.3, delay: 0.35 + i * 0.07 },
                            y: { duration: 3 + i * 0.4, repeat: Infinity, repeatDelay: 1 + i * 0.3, ease: "easeInOut", delay: 0.5 + i * 0.07 },
                            scale: { type: "spring", stiffness: 320, damping: 18, delay: 0.35 + i * 0.07 },
                            rotate: { type: "spring", stiffness: 200, damping: 14, delay: 0.35 + i * 0.07 },
                          }}
                          whileHover={{ scale: 1.05, y: -3, boxShadow: "0 4px 14px hsla(30, 30%, 60%, 0.2)" }}
                          whileTap={{ scale: 0.92 }}
                        >
                          {chip}
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </motion.div>

              {/* ── INPUT ZONE ── */}
              <motion.form
                onSubmit={handleSubmit}
                className="shrink-0 flex items-center gap-3.5 px-7 pb-7 pt-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.3, ease: "easeOut" }}
              >
                <div className="relative flex-1">
                  {/* subtle glow pulse */}
                  <motion.div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{
                      background: "radial-gradient(ellipse, hsla(5, 85%, 50%, 0.06) 0%, transparent 70%)",
                    }}
                    animate={{ opacity: [0, 0.6, 0] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 12, ease: "easeInOut" }}
                  />
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask Benny about pizza, parties, or lore…"
                    disabled={isStreaming}
                    className="w-full px-6 py-4 text-[15px] outline-none disabled:opacity-60"
                    style={{
                      borderRadius: 100,
                      background: "hsla(36, 30%, 98%, 0.9)",
                      color: dough.textPrimary,
                      boxShadow: "inset 0 2px 6px hsla(36, 30%, 70%, 0.18), 0 1px 3px hsla(0, 0%, 0%, 0.04)",
                    }}
                  />
                </div>
                <motion.button
                  type="submit"
                  disabled={!input.trim() || isStreaming}
                  className="shrink-0 disabled:opacity-40 cursor-pointer flex items-center justify-center"
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 100,
                    background: dough.accent,
                    color: "hsl(0, 0%, 100%)",
                    boxShadow: "0 5px 18px hsla(5, 85%, 40%, 0.3), inset 0 1px 2px hsla(0, 0%, 100%, 0.15)",
                  }}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.88 }}
                  aria-label="Send message"
                >
                  <Send size={20} />
                </motion.button>
              </motion.form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MoltoBenny;
