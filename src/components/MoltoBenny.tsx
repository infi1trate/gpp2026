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

const BENNY_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/benny-chat`;

/* ─── types ─── */
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

let msgId = 0;
const nextId = () => `msg-${++msgId}`;

/* ─── streaming helper ─── */
async function streamBennyChat({
  messages,
  onDelta,
  onDone,
  onError,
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

    if (!resp.body) {
      onError("No response stream received.");
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let newlineIdx: number;
      while ((newlineIdx = buffer.indexOf("\n")) !== -1) {
        let line = buffer.slice(0, newlineIdx);
        buffer = buffer.slice(newlineIdx + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;

        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") {
          onDone();
          return;
        }

        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) onDelta(content);
        } catch {
          buffer = line + "\n" + buffer;
          break;
        }
      }
    }

    // flush remaining
    if (buffer.trim()) {
      for (let raw of buffer.split("\n")) {
        if (!raw) continue;
        if (raw.endsWith("\r")) raw = raw.slice(0, -1);
        if (raw.startsWith(":") || raw.trim() === "") continue;
        if (!raw.startsWith("data: ")) continue;
        const jsonStr = raw.slice(6).trim();
        if (jsonStr === "[DONE]") continue;
        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) onDelta(content);
        } catch { /* ignore */ }
      }
    }

    onDone();
  } catch (e) {
    onError(e instanceof Error ? e.message : "Connection failed.");
  }
}

/* ─── component ─── */
const MoltoBenny = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [typingPhrase, setTypingPhrase] = useState(TYPING_PHRASES[0]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();

  /* auto-scroll */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  /* focus input on open */
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 400);
  }, [open]);

  /* send message */
  const send = useCallback(
    (text: string) => {
      if (!text.trim() || isStreaming) return;
      const trimmed = text.trim();
      const userMsg: ChatMessage = { id: nextId(), role: "user", content: trimmed };
      const assistantId = nextId();

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsStreaming(true);
      setTypingPhrase(TYPING_PHRASES[Math.floor(Math.random() * TYPING_PHRASES.length)]);

      // Build history for the API (exclude IDs)
      const apiMessages = [...messages, userMsg]
        .filter((m) => m.content !== WELCOME_MESSAGE || m.role !== "assistant")
        .map(({ role, content }) => ({ role, content }));

      let assistantContent = "";
      let assistantCreated = false;

      streamBennyChat({
        messages: apiMessages,
        onDelta: (chunk) => {
          assistantContent += chunk;
          const snapshot = assistantContent;
          setMessages((prev) => {
            if (!assistantCreated) {
              assistantCreated = true;
              return [...prev, { id: assistantId, role: "assistant", content: snapshot }];
            }
            return prev.map((m) => (m.id === assistantId ? { ...m, content: snapshot } : m));
          });
        },
        onDone: () => {
          setIsStreaming(false);
        },
        onError: (err) => {
          setIsStreaming(false);
          setMessages((prev) => [
            ...prev,
            {
              id: assistantCreated ? assistantId : nextId(),
              role: "assistant",
              content: err || "Benny's oven malfunctioned. Give it another try! 🍕",
            },
          ]);
        },
      });
    },
    [messages, isStreaming],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const showChips = messages.length <= 1 && !isStreaming;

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
                boxShadow: "0 6px 24px hsla(5, 85%, 30%, 0.35), 0 2px 8px hsla(0, 0%, 0%, 0.12)",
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
                boxShadow: "0 16px 64px hsla(0, 0%, 0%, 0.18), 0 4px 16px hsla(0, 0%, 0%, 0.08)",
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
                  <h3 className="font-display text-lg font-bold leading-tight" style={{ color: "hsl(220, 30%, 15%)" }}>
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
                      className="max-w-[82%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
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

                {/* typing indicator — only show before first token arrives */}
                {isStreaming && !messages.some((m) => m.role === "assistant" && m.id === `msg-${msgId}`) && (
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
                  disabled={isStreaming}
                  className="flex-1 px-4 py-3 text-sm rounded-2xl outline-none disabled:opacity-60"
                  style={{
                    background: "hsla(0, 0%, 100%, 0.7)",
                    color: "hsl(220, 30%, 15%)",
                    border: "1.5px solid hsla(40, 20%, 85%, 0.6)",
                  }}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isStreaming}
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
