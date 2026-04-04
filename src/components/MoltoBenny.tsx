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

/* ─── rotating greetings ─── */
const GREETINGS = [
  "Ciao! I'm Benny — your pizza-powered guide. Ask me anything about PizzaDAO! 🍕",
  "Buongiorno! Benny here. What would you like to know about the Global Pizza Party?",
  "¡Hola! I'm Molto Benny. Let's talk pizza, parties, and community! 🎉",
  "Bonjour! Benny at your service. Ask me about Bitcoin Pizza Day, lore, or how to join!",
  "Molto bene! I'm Benny. Ask me about PizzaDAO, Rare Pizzas, or pizza culture. 🍕",
];

/* ─── rotating placeholders ─── */
const PLACEHOLDERS = [
  "Ask Benny about pizza, parties, or lore…",
  "What's the Global Pizza Party?",
  "Tell me about Bitcoin Pizza Day…",
  "How do I host a pizza party?",
  "What are Rare Pizzas?",
  "Ask me anything pizza…",
];

/* ─── preset chips with colors ─── */
const PRESET_CHIPS: { label: string; color: string; border: string }[] = [
  { label: "What is PizzaDAO?", color: "hsla(30, 55%, 93%, 0.9)", border: "hsla(30, 40%, 85%, 0.5)" },
  { label: "When is the Global Pizza Party?", color: "hsla(5, 50%, 94%, 0.9)", border: "hsla(5, 40%, 87%, 0.5)" },
  { label: "Why did Bitcoin Pizza Day start?", color: "hsla(45, 55%, 93%, 0.9)", border: "hsla(45, 40%, 85%, 0.5)" },
  { label: "What are Rare Pizzas?", color: "hsla(280, 35%, 94%, 0.9)", border: "hsla(280, 25%, 87%, 0.5)" },
  { label: "How do I host a party?", color: "hsla(150, 35%, 93%, 0.9)", border: "hsla(150, 25%, 86%, 0.5)" },
  { label: "How do I get involved?", color: "hsla(15, 55%, 93%, 0.9)", border: "hsla(15, 40%, 85%, 0.5)" },
  { label: "Why pizza?", color: "hsla(200, 35%, 94%, 0.9)", border: "hsla(200, 25%, 87%, 0.5)" },
  { label: "Tell me the lore", color: "hsla(320, 30%, 94%, 0.9)", border: "hsla(320, 20%, 87%, 0.5)" },
];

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

/* ─── rotating phrase hook ─── */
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

/* ─── rotating placeholder hook ─── */
function useRotatingPlaceholder() {
  const [ph, setPh] = useState(PLACEHOLDERS[0]);
  useEffect(() => {
    const iv = setInterval(() => {
      setPh((prev) => {
        let next: string;
        do { next = PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)]; } while (next === prev);
        return next;
      });
    }, 4000);
    return () => clearInterval(iv);
  }, []);
  return ph;
}

/* ═══════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════ */
const MoltoBenny = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: nextId(), role: "assistant", content: GREETINGS[Math.floor(Math.random() * GREETINGS.length)] },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const typingPhrase = useRotatingPhrase(showTyping);
  const placeholder = useRotatingPlaceholder();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, showTyping]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 400);
  }, [open]);

  const welcomeContent = messages[0]?.content;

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
      .filter((m) => !GREETINGS.includes(m.content) || m.role !== "assistant")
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
    bg: "linear-gradient(180deg, hsl(36, 45%, 96%) 0%, hsl(30, 35%, 94%) 100%)",
    bgSolid: "hsl(36, 40%, 95%)",
    surface: "hsla(36, 35%, 92%, 0.6)",
    bubbleBg: "hsla(36, 35%, 97%, 0.92)",
    bubbleBorder: "hsla(36, 25%, 88%, 0.4)",
    bubbleHighlight: "inset 0 1px 0 hsla(0, 0%, 100%, 0.6)",
    textPrimary: "hsl(220, 30%, 15%)",
    textSecondary: "hsl(220, 15%, 50%)",
    accent: "hsl(5, 85%, 50%)",
    accentSoft: "hsla(5, 85%, 50%, 0.08)",
    accentBorder: "hsla(5, 85%, 50%, 0.18)",
    accentText: "hsl(5, 75%, 40%)",
    insetShadow: "inset 0 2px 8px hsla(36, 30%, 70%, 0.15)",
    panelShadow: "0 24px 80px hsla(0, 0%, 0%, 0.18), 0 8px 24px hsla(0, 0%, 0%, 0.06)",
    panelBorder: "1.5px solid hsla(36, 30%, 88%, 0.5)",
    panelHighlight: "inset 0 1px 0 hsla(0, 0%, 100%, 0.4)",
  };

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
            <img
              src={bennyDefault}
              alt="Molto Benny"
              className="w-full h-full rounded-full object-cover relative"
              style={{
                boxShadow: "0 6px 24px hsla(5, 85%, 30%, 0.35), 0 2px 8px hsla(0, 0%, 0%, 0.12)",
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
                : { bottom: 24, right: 28, width: 420, height: "min(700px, calc(100vh - 48px))" }
            }
            initial={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.9, y: 40 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.92, y: 24 }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 24,
              mass: 0.9,
            }}
          >
            <div
              className="flex flex-col w-full h-full overflow-hidden relative"
              style={{
                borderRadius: isMobile ? "36px 36px 0 0" : 36,
                background: dough.bg,
                boxShadow: `${dough.panelShadow}, ${dough.panelHighlight}`,
                border: dough.panelBorder,
              }}
            >
              {/* ── HEADER ZONE ── */}
              <motion.div
                className="relative flex flex-col items-center pt-8 pb-2 px-8 shrink-0 overflow-visible"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04, duration: 0.3, ease: "easeOut" }}
              >
                {/* warm glow behind avatar */}
                <motion.div
                  className="absolute rounded-full"
                  style={{
                    width: 180,
                    height: 180,
                    top: 6,
                    background: "radial-gradient(circle, hsla(36, 65%, 80%, 0.5) 0%, hsla(5, 85%, 50%, 0.1) 45%, transparent 70%)",
                    filter: "blur(8px)",
                  }}
                  animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* avatar — oversized, overlapping into chat body */}
                <motion.img
                  src={bennyChat}
                  alt="Molto Benny"
                  className="object-contain relative"
                  style={{
                    width: 150,
                    height: 150,
                    marginBottom: -22,
                    zIndex: 2,
                    filter: "drop-shadow(0 10px 24px hsla(5, 85%, 30%, 0.2))",
                  }}
                  initial={{ scale: 0.6, y: 24 }}
                  animate={{ scale: 1, y: [0, -5, 0] }}
                  transition={{
                    scale: { type: "spring", stiffness: 260, damping: 16 },
                    y: { duration: 4.5, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut" },
                  }}
                  whileHover={{ scale: 1.08, rotate: [0, -3, 3, 0] }}
                />

                <h3
                  className="font-display text-[1.6rem] font-bold mt-6 leading-tight tracking-wide relative"
                  style={{ color: dough.textPrimary, zIndex: 1 }}
                >
                  Molto Benny
                </h3>
                <p
                  className="text-sm font-semibold mt-2 tracking-widest uppercase relative"
                  style={{ color: dough.accent, zIndex: 1, letterSpacing: "0.12em" }}
                >
                  Pizza-powered guide
                </p>
                <p
                  className="text-xs mt-2.5 mb-1 tracking-wide relative"
                  style={{ color: dough.textSecondary, zIndex: 1 }}
                >
                  Ask me about pizza, parties, or lore
                </p>

                {/* close button */}
                <button
                  onClick={() => setOpen(false)}
                  className="absolute top-4 right-4 p-3 rounded-full transition-colors hover:bg-black/10 cursor-pointer"
                  style={{
                    background: dough.surface,
                    boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                    zIndex: 3,
                    borderRadius: 100,
                  }}
                  aria-label="Close"
                >
                  <X size={15} style={{ color: dough.textSecondary }} />
                </button>
              </motion.div>

              {/* ── CONVERSATION ZONE ── */}
              <motion.div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-7 py-6 space-y-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.3 }}
              >
                {messages.map((m, i) => (
                  <motion.div
                    key={m.id}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    initial={{ opacity: 0, y: 16, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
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
                                padding: "16px 22px 18px 20px",
                                borderRadius: "28px 28px 28px 12px",
                                background: dough.bubbleBg,
                                color: dough.textPrimary,
                                border: `1px solid ${dough.bubbleBorder}`,
                                boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                                fontSize: "0.95rem",
                                lineHeight: 1.75,
                              }
                            : {
                                padding: "14px 22px 16px 20px",
                                borderRadius: "28px 28px 12px 28px",
                                background: "linear-gradient(135deg, hsl(5, 75%, 52%) 0%, hsl(5, 80%, 48%) 100%)",
                                color: "hsl(0, 0%, 100%)",
                                boxShadow: "0 5px 16px hsla(5, 85%, 40%, 0.22), inset 0 1px 0 hsla(0, 0%, 100%, 0.15)",
                                fontSize: "0.95rem",
                                lineHeight: 1.75,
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
                      initial={{ opacity: 0, y: 14, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    >
                      <div
                        className="flex items-center gap-3 italic"
                        style={{
                          padding: "16px 22px 16px 20px",
                          borderRadius: "28px 28px 28px 12px",
                          background: dough.bubbleBg,
                          color: dough.textSecondary,
                          border: `1px solid ${dough.bubbleBorder}`,
                          boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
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
                  <div className="flex flex-wrap gap-4 pt-5 pb-2 justify-center">
                    {PRESET_CHIPS.map((chip, i) => {
                      const rotation = [1.5, -1.2, 2, -1.4, 1, -1.8, 1.3, -0.8][i] || 0;
                      return (
                        <motion.button
                          key={chip.label}
                          onClick={() => send(chip.label)}
                          className="px-6 py-3 text-[13px] font-medium cursor-pointer"
                          style={{
                            borderRadius: 100,
                            background: chip.color,
                            color: dough.accentText,
                            border: `1px solid ${chip.border}`,
                            boxShadow: `0 3px 10px hsla(30, 30%, 70%, 0.14), ${dough.bubbleHighlight}`,
                          }}
                          initial={{ opacity: 0, y: 22, scale: 0.82, rotate: rotation * 2.5 }}
                          animate={{
                            opacity: 1,
                            y: [0, -3, 0],
                            scale: 1,
                            rotate: rotation,
                          }}
                          transition={{
                            opacity: { duration: 0.35, delay: 0.4 + i * 0.08 },
                            y: { duration: 3.5 + i * 0.5, repeat: Infinity, repeatDelay: 1.5 + i * 0.4, ease: "easeInOut", delay: 0.5 + i * 0.08 },
                            scale: { type: "spring", stiffness: 280, damping: 16, delay: 0.4 + i * 0.08 },
                            rotate: { type: "spring", stiffness: 180, damping: 12, delay: 0.4 + i * 0.08 },
                          }}
                          whileHover={{ scale: 1.07, y: -4, boxShadow: "0 6px 18px hsla(30, 30%, 60%, 0.22)" }}
                          whileTap={{ scale: 0.9 }}
                        >
                          {chip.label}
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </motion.div>

              {/* ── INPUT ZONE ── */}
              <motion.form
                onSubmit={handleSubmit}
                className="shrink-0 flex items-center gap-4 px-7 pb-7 pt-3"
                initial={{ opacity: 0, y: 12 }}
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
                    placeholder={placeholder}
                    disabled={isStreaming}
                    className="w-full px-7 py-4.5 text-[15px] outline-none disabled:opacity-60"
                    style={{
                      borderRadius: 100,
                      background: "hsla(36, 35%, 98%, 0.95)",
                      color: dough.textPrimary,
                      boxShadow: `inset 0 2px 8px hsla(36, 30%, 70%, 0.2), 0 1px 3px hsla(0, 0%, 0%, 0.04), ${dough.bubbleHighlight}`,
                    }}
                  />
                </div>
                <motion.button
                  type="submit"
                  disabled={!input.trim() || isStreaming}
                  className="shrink-0 disabled:opacity-40 cursor-pointer flex items-center justify-center"
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 100,
                    background: "linear-gradient(135deg, hsl(5, 85%, 52%) 0%, hsl(5, 80%, 46%) 100%)",
                    color: "hsl(0, 0%, 100%)",
                    boxShadow: "0 6px 20px hsla(5, 85%, 40%, 0.3), inset 0 1px 2px hsla(0, 0%, 100%, 0.2)",
                  }}
                  whileHover={{ scale: 1.12, y: -2 }}
                  whileTap={{ scale: 0.85 }}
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
