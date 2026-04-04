import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, MessageCircle, CalendarDays, Rocket } from "lucide-react";
import bennyDefault from "@/assets/benny-default.png";
import bennyChat from "@/assets/benny-chat.png";
import { useIsMobile } from "@/hooks/use-mobile";

/* ─── typing indicator phrases ─── */
const TYPING_PHRASES = [
  "Benny is kneading an answer…",
  "Consulting the pizza archives…",
  "Adding extra mozzarella…",
  "Warming up the oven…",
  "Tossing the dough of knowledge…",
];

/* ─── tab types ─── */
type TabId = "ask" | "event" | "involve";

const TABS: { id: TabId; label: string; icon: typeof MessageCircle }[] = [
  { id: "ask", label: "Ask Benny", icon: MessageCircle },
  { id: "event", label: "Event Help", icon: CalendarDays },
  { id: "involve", label: "Get Involved", icon: Rocket },
];

/* ─── structured content for tabs ─── */
interface ActionCard {
  emoji: string;
  title: string;
  description: string;
  action: string; // sent to Benny as a question
}

const EVENT_HELP_CARDS: ActionCard[] = [
  { emoji: "📅", title: "When is the event?", description: "Date, time, and what to expect", action: "When is the Global Pizza Party and what should I expect?" },
  { emoji: "🌍", title: "What is the Global Pizza Party?", description: "The world's biggest pizza celebration", action: "What is the Global Pizza Party?" },
  { emoji: "📍", title: "How do I find a city?", description: "Find a party near you", action: "How do I find a Global Pizza Party in my city?" },
  { emoji: "🍕", title: "What happens at a party?", description: "What the experience is like", action: "What happens at a Global Pizza Party?" },
  { emoji: "✋", title: "Can I still participate?", description: "It's not too late to join", action: "Can I still participate in the Global Pizza Party this year?" },
];

const GET_INVOLVED_CARDS: ActionCard[] = [
  { emoji: "🏠", title: "Host a party", description: "Bring pizza to your city", action: "How do I host a Global Pizza Party in my city?" },
  { emoji: "🤝", title: "Partner with PizzaDAO", description: "Support the mission at scale", action: "How can I or my company partner with PizzaDAO?" },
  { emoji: "💬", title: "Join the community", description: "Connect with pizza people worldwide", action: "How do I join the PizzaDAO community?" },
  { emoji: "🎨", title: "Learn about Rare Pizzas", description: "Collectible art meets community", action: "What are Rare Pizzas and how do I get one?" },
];

/* ─── preset chips for Ask tab ─── */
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
  const [activeTab, setActiveTab] = useState<TabId>("ask");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const typingPhrase = useRotatingPhrase(showTyping);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, showTyping]);

  useEffect(() => {
    if (open && activeTab === "ask") setTimeout(() => inputRef.current?.focus(), 400);
  }, [open, activeTab]);

  const send = useCallback((text: string) => {
    if (!text.trim() || isStreaming) return;
    // Switch to Ask tab when sending
    setActiveTab("ask");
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

  /* ─── Tab segment control ─── */
  const TabBar = () => (
    <div
      className="flex gap-1 mx-4 mt-3 mb-1 p-1 rounded-2xl shrink-0"
      style={{ background: "hsla(40, 25%, 90%, 0.7)" }}
    >
      {TABS.map((tab) => {
        const active = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="relative flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            style={{ color: active ? "hsl(220, 30%, 15%)" : "hsl(220, 15%, 50%)" }}
          >
            {active && (
              <motion.div
                layoutId="benny-tab-bg"
                className="absolute inset-0 rounded-xl"
                style={{
                  background: "hsla(0, 0%, 100%, 0.85)",
                  boxShadow: "0 1px 4px hsla(0, 0%, 0%, 0.08)",
                }}
                transition={{ type: "spring", stiffness: 400, damping: 28 }}
              />
            )}
            <span className="relative flex items-center gap-1">
              <Icon size={13} />
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );

  /* ─── Action card component ─── */
  const ActionCardItem = ({ card, index }: { card: ActionCard; index: number }) => (
    <motion.button
      onClick={() => send(card.action)}
      className="flex items-start gap-3 w-full text-left px-4 py-3 rounded-2xl cursor-pointer transition-colors"
      style={{
        background: "hsla(0, 0%, 100%, 0.6)",
        border: "1px solid hsla(40, 20%, 85%, 0.5)",
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 24, delay: 0.1 + index * 0.05 }}
      whileHover={{ scale: 1.02, backgroundColor: "hsla(0, 0%, 100%, 0.85)" }}
      whileTap={{ scale: 0.98 }}
    >
      <span className="text-lg shrink-0 mt-0.5">{card.emoji}</span>
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight" style={{ color: "hsl(220, 30%, 15%)" }}>
          {card.title}
        </p>
        <p className="text-xs mt-0.5 leading-snug" style={{ color: "hsl(220, 15%, 50%)" }}>
          {card.description}
        </p>
      </div>
    </motion.button>
  );

  /* ─── Structured tab content ─── */
  const StructuredContent = ({ cards, heading }: { cards: ActionCard[]; heading: string }) => (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      <motion.p
        className="text-xs font-medium mb-3 px-1"
        style={{ color: "hsl(220, 15%, 50%)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.05 }}
      >
        {heading}
      </motion.p>
      <div className="space-y-2">
        {cards.map((card, i) => (
          <ActionCardItem key={card.title} card={card} index={i} />
        ))}
      </div>
    </div>
  );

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
                : { bottom: 24, right: 28, width: 480, height: "min(700px, calc(100vh - 48px))" }
            }
            initial={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.88, y: 40 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.88, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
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
                <motion.img
                  src={bennyChat}
                  alt="Molto Benny"
                  className="shrink-0 rounded-2xl object-cover"
                  style={{ width: 64, height: 64, border: "2px solid hsla(0, 0%, 100%, 0.8)" }}
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 5, ease: "easeInOut" }}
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
                  className="absolute top-3 right-3 p-1.5 rounded-full transition-colors hover:bg-black/10"
                  style={{ background: "hsla(0, 0%, 0%, 0.06)" }}
                  aria-label="Close"
                >
                  <X size={18} style={{ color: "hsl(220, 15%, 40%)" }} />
                </button>
              </div>

              {/* ── TAB BAR ── */}
              <TabBar />

              {/* ── TAB CONTENT ── */}
              <AnimatePresence mode="wait">
                {activeTab === "ask" && (
                  <motion.div
                    key="ask"
                    className="flex flex-col flex-1 min-h-0"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.15 }}
                  >
                    {/* MESSAGES */}
                    <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                      {messages.map((m, i) => (
                        <motion.div
                          key={m.id}
                          className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30, delay: i === 0 ? 0.2 : 0 }}
                        >
                          <div className="flex items-end gap-1.5 max-w-[82%]">
                            {m.role === "assistant" && m.offTopic && (
                              <motion.span
                                className="text-base shrink-0 mb-1"
                                animate={{ rotate: [0, -8, 8, -6, 4, 0] }}
                                transition={{ duration: 0.6, ease: "easeInOut" }}
                              >
                                🍕
                              </motion.span>
                            )}
                            <div
                              className="px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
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
                        </motion.div>
                      ))}

                      <AnimatePresence>
                        {showTyping && (
                          <motion.div
                            className="flex justify-start"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          >
                            <div
                              className="flex items-center gap-2 px-4 py-2.5 text-sm italic"
                              style={{
                                borderRadius: "18px 18px 18px 6px",
                                background: "hsla(0, 0%, 100%, 0.75)",
                                color: "hsl(220, 15%, 50%)",
                                border: "1px solid hsla(40, 20%, 85%, 0.5)",
                              }}
                            >
                              <span className="flex gap-0.5">
                                {[0, 1, 2].map((i) => (
                                  <motion.span
                                    key={i}
                                    className="inline-block w-1.5 h-1.5 rounded-full"
                                    style={{ background: "hsl(5, 85%, 50%)" }}
                                    animate={{ y: [0, -4, 0] }}
                                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                                  />
                                ))}
                              </span>
                              <motion.span
                                key={typingPhrase}
                                initial={{ opacity: 0, x: 4 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.25 }}
                              >
                                {typingPhrase}
                              </motion.span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {showChips && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          {PRESET_CHIPS.map((chip, i) => (
                            <motion.button
                              key={chip}
                              onClick={() => send(chip)}
                              className="px-3.5 py-1.5 text-xs font-medium rounded-full cursor-pointer"
                              style={{
                                background: "hsla(5, 85%, 50%, 0.08)",
                                color: "hsl(5, 75%, 40%)",
                                border: "1px solid hsla(5, 85%, 50%, 0.18)",
                              }}
                              initial={{ opacity: 0, y: 10, scale: 0.92 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ type: "spring", stiffness: 400, damping: 22, delay: 0.35 + i * 0.06 }}
                              whileHover={{ scale: 1.06 }}
                              whileTap={{ scale: 0.94 }}
                            >
                              {chip}
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* INPUT */}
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
                      <motion.button
                        type="submit"
                        disabled={!input.trim() || isStreaming}
                        className="shrink-0 p-3 rounded-2xl disabled:opacity-40 cursor-pointer"
                        style={{
                          background: "hsl(5, 85%, 50%)",
                          color: "hsl(0, 0%, 100%)",
                          boxShadow: "0 3px 10px hsla(5, 85%, 40%, 0.3)",
                        }}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        aria-label="Send message"
                      >
                        <Send size={18} />
                      </motion.button>
                    </form>
                  </motion.div>
                )}

                {activeTab === "event" && (
                  <motion.div
                    key="event"
                    className="flex flex-col flex-1 min-h-0"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <StructuredContent
                      cards={EVENT_HELP_CARDS}
                      heading="Quick answers about the event — tap any to ask Benny"
                    />
                  </motion.div>
                )}

                {activeTab === "involve" && (
                  <motion.div
                    key="involve"
                    className="flex flex-col flex-1 min-h-0"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <StructuredContent
                      cards={GET_INVOLVED_CARDS}
                      heading="Ways to participate — tap any to learn more"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MoltoBenny;
