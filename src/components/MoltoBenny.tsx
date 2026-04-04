import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, RotateCcw } from "lucide-react";
import bennyDefault from "@/assets/benny-default.png";
import bennyChat from "@/assets/benny-chat.png";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  GREETINGS, PRESET_CHIPS, TABS, QUICK_ACTIONS,
  EVENT_HELP_CARDS, GET_INVOLVED_CARDS,
  looksOffTopic, dough,
  type BennyTab,
} from "./benny/bennyData";
import { useRotatingPhrase, useRotatingPlaceholder } from "./benny/bennyHooks";
import { streamBennyChat } from "./benny/bennyStream";
import SendPizzaFlow from "./benny/SendPizzaFlow";

/* ─── types ─── */
interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  offTopic?: boolean;
}

let msgId = 0;
const nextId = () => `msg-${++msgId}`;
const freshGreeting = () => GREETINGS[Math.floor(Math.random() * GREETINGS.length)];

/* ═══════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════ */
const MoltoBenny = () => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<BennyTab>("ask");
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: nextId(), role: "assistant", content: freshGreeting() },
  ]);
  const [input, setInput] = useState("");
  const [showPizzaFlow, setShowPizzaFlow] = useState(false);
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

  /* ─── reset ─── */
  const handleReset = useCallback(() => {
    setMessages([{ id: nextId(), role: "assistant", content: freshGreeting() }]);
    setInput("");
    setIsStreaming(false);
    setShowTyping(false);
    setActiveTab("ask");
    setShowPizzaFlow(false);
  }, []);

  /* ─── detect send-pizza intent ─── */
  const PIZZA_TRIGGERS = ["send pizza", "send a pizza", "pizza to a friend", "__SEND_PIZZA__"];
  const isPizzaTrigger = (text: string) =>
    PIZZA_TRIGGERS.some((t) => text.toLowerCase().includes(t) || text === t);

  /* ─── send ─── */
  const send = useCallback((text: string) => {
    if (!text.trim() || isStreaming) return;
    const trimmed = text.trim();

    // Intercept pizza flow trigger
    if (isPizzaTrigger(trimmed)) {
      setShowPizzaFlow(true);
      setInput("");
      return;
    }

    const userMsg: ChatMessage = { id: nextId(), role: "user", content: trimmed };
    const assistantId = nextId();

    // Switch to Ask Benny tab when sending
    setActiveTab("ask");
    setShowPizzaFlow(false);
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
  const showChips = messages.length <= 1 && !isStreaming && activeTab === "ask";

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
              style={{ boxShadow: "0 6px 24px hsla(5, 85%, 30%, 0.35), 0 2px 8px hsla(0, 0%, 0%, 0.12)" }}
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
                : { bottom: 24, right: 28, width: 420, height: "min(720px, calc(100vh - 48px))" }
            }
            initial={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.9, y: 40 }}
            animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            exit={isMobile ? { y: "100%" } : { opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: "spring", stiffness: 280, damping: 24, mass: 0.9 }}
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
              {/* ── HEADER ── */}
              <motion.div
                className="relative flex flex-col items-center pt-7 pb-1 px-8 shrink-0 overflow-visible"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04, duration: 0.3 }}
              >
                {/* warm glow */}
                <motion.div
                  className="absolute rounded-full"
                  style={{
                    width: 180, height: 180, top: 2,
                    background: "radial-gradient(circle, hsla(36, 65%, 80%, 0.5) 0%, hsla(5, 85%, 50%, 0.1) 45%, transparent 70%)",
                    filter: "blur(8px)",
                  }}
                  animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* avatar */}
                <motion.img
                  src={bennyChat}
                  alt="Molto Benny"
                  className="object-contain relative"
                  style={{
                    width: 130, height: 130, marginBottom: -18, zIndex: 2,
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
                  className="font-display text-[1.45rem] font-bold mt-5 leading-tight tracking-wide relative"
                  style={{ color: dough.textPrimary, zIndex: 1 }}
                >
                  Molto Benny
                </h3>
                <p
                  className="text-xs font-semibold mt-1.5 tracking-widest uppercase relative"
                  style={{ color: dough.accent, zIndex: 1, letterSpacing: "0.12em" }}
                >
                  Pizza-powered guide
                </p>

                {/* close + reset buttons */}
                <div className="absolute top-3 right-3 flex items-center gap-2" style={{ zIndex: 3 }}>
                  <button
                    onClick={handleReset}
                    className="p-2.5 rounded-full transition-colors hover:bg-black/10 cursor-pointer"
                    style={{
                      background: dough.surface,
                      boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                      borderRadius: 100,
                    }}
                    aria-label="Start fresh"
                    title="Start fresh"
                  >
                    <RotateCcw size={14} style={{ color: dough.textSecondary }} />
                  </button>
                  <button
                    onClick={() => setOpen(false)}
                    className="p-2.5 rounded-full transition-colors hover:bg-black/10 cursor-pointer"
                    style={{
                      background: dough.surface,
                      boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                      borderRadius: 100,
                    }}
                    aria-label="Close"
                  >
                    <X size={14} style={{ color: dough.textSecondary }} />
                  </button>
                </div>
              </motion.div>

              {/* ── TAB BAR ── */}
              <motion.div
                className="shrink-0 px-6 pt-3 pb-1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.25 }}
              >
                <div
                  className="flex items-center gap-1 p-1"
                  style={{
                    borderRadius: 100,
                    background: dough.tabBg,
                    boxShadow: dough.insetShadow,
                  }}
                >
                  {TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <motion.button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className="flex-1 text-[12px] font-semibold py-2.5 cursor-pointer relative"
                        style={{
                          borderRadius: 100,
                          background: isActive ? dough.tabActive : "transparent",
                          color: isActive ? dough.textPrimary : dough.textSecondary,
                          boxShadow: isActive ? dough.tabActiveShadow : "none",
                          transition: "background 0.15s, color 0.15s, box-shadow 0.15s",
                        }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {tab.label}
                        {isActive && (
                          <motion.div
                            className="absolute inset-0 rounded-full pointer-events-none"
                            style={{ boxShadow: "0 0 12px hsla(5, 85%, 50%, 0.08)" }}
                            layoutId="benny-tab-glow"
                            transition={{ type: "spring", stiffness: 400, damping: 28 }}
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>

              {/* ── CONTENT ZONE ── */}
              <div className="flex-1 overflow-hidden relative">
                {showPizzaFlow ? (
                  <SendPizzaFlow
                    onBack={() => setShowPizzaFlow(false)}
                    onInjectMessage={(text) => {
                      setMessages((prev) => [
                        ...prev,
                        { id: nextId(), role: "assistant", content: text },
                      ]);
                    }}
                  />
                ) : (
                  <AnimatePresence mode="wait">
                  {activeTab === "ask" ? (
                    <motion.div
                      key="ask"
                      ref={scrollRef}
                      className="absolute inset-0 overflow-y-auto px-7 py-5 space-y-5"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                    >
                      {/* Chat messages */}
                      {messages.map((m, i) => (
                        <motion.div
                          key={m.id}
                          className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                          initial={{ opacity: 0, y: 16, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            type: "spring", stiffness: 300, damping: 20,
                            delay: i === 0 ? 0.2 : 0,
                          }}
                        >
                          <div className="flex items-end gap-2 max-w-[85%]">
                            {m.role === "assistant" && m.offTopic && (
                              <motion.span
                                className="text-lg shrink-0 mb-1"
                                animate={{ rotate: [0, -8, 8, -6, 4, 0] }}
                                transition={{ duration: 0.6 }}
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
                                      boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                                      fontSize: "0.925rem",
                                      lineHeight: 1.7,
                                    }
                                  : {
                                      padding: "12px 20px 14px 18px",
                                      borderRadius: "26px 26px 10px 26px",
                                      background: "linear-gradient(135deg, hsl(5, 75%, 52%) 0%, hsl(5, 80%, 48%) 100%)",
                                      color: "hsl(0, 0%, 100%)",
                                      boxShadow: "0 5px 16px hsla(5, 85%, 40%, 0.22), inset 0 1px 0 hsla(0, 0%, 100%, 0.15)",
                                      fontSize: "0.925rem",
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
                            initial={{ opacity: 0, y: 14, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ type: "spring", stiffness: 300, damping: 22 }}
                          >
                            <div
                              className="flex items-center gap-3 italic"
                              style={{
                                padding: "14px 20px",
                                borderRadius: "26px 26px 26px 10px",
                                background: dough.bubbleBg,
                                color: dough.textSecondary,
                                border: `1px solid ${dough.bubbleBorder}`,
                                boxShadow: `${dough.insetShadow}, ${dough.bubbleHighlight}`,
                                fontSize: "0.85rem",
                              }}
                            >
                              <span className="flex gap-1">
                                {[0, 1, 2].map((j) => (
                                  <motion.span
                                    key={j}
                                    className="inline-block w-2 h-2 rounded-full"
                                    style={{ background: dough.accent }}
                                    animate={{ y: [0, -5, 0] }}
                                    transition={{ duration: 0.6, repeat: Infinity, delay: j * 0.15 }}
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

                      {/* suggestion chips */}
                      {showChips && (
                        <div className="flex flex-wrap gap-3.5 pt-4 pb-1 justify-center">
                          {PRESET_CHIPS.map((chip, i) => {
                            const rotation = [1.5, -1.2, 2, -1.4, 1, -1.8, 1.3, -0.8][i] || 0;
                            return (
                              <motion.button
                                key={chip.label}
                                onClick={() => send(chip.label)}
                                className="px-5 py-2.5 text-[12.5px] font-medium cursor-pointer"
                                style={{
                                  borderRadius: 100,
                                  background: chip.color,
                                  color: dough.accentText,
                                  border: `1px solid ${chip.border}`,
                                  boxShadow: `0 3px 10px hsla(30, 30%, 70%, 0.14), ${dough.bubbleHighlight}`,
                                }}
                                initial={{ opacity: 0, y: 20, scale: 0.82, rotate: rotation * 2.5 }}
                                animate={{ opacity: 1, y: [0, -3, 0], scale: 1, rotate: rotation }}
                                transition={{
                                  opacity: { duration: 0.3, delay: 0.35 + i * 0.07 },
                                  y: { duration: 3.5 + i * 0.5, repeat: Infinity, repeatDelay: 1.5 + i * 0.4, ease: "easeInOut", delay: 0.5 + i * 0.07 },
                                  scale: { type: "spring", stiffness: 280, damping: 16, delay: 0.35 + i * 0.07 },
                                  rotate: { type: "spring", stiffness: 180, damping: 12, delay: 0.35 + i * 0.07 },
                                }}
                                whileHover={{ scale: 1.07, y: -4 }}
                                whileTap={{ scale: 0.9 }}
                              >
                                {chip.label}
                              </motion.button>
                            );
                          })}
                        </div>
                      )}
                    </motion.div>
                  ) : activeTab === "event" ? (
                    <motion.div
                      key="event"
                      className="absolute inset-0 overflow-y-auto px-7 py-5"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                    >
                      <p className="text-xs font-medium mb-4 text-center" style={{ color: dough.textSecondary }}>
                        Quick answers about the event
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {EVENT_HELP_CARDS.map((card, i) => (
                          <motion.button
                            key={card.label}
                            onClick={() => send(card.question)}
                            className="flex flex-col items-center gap-2.5 p-5 cursor-pointer text-center"
                            style={{
                              borderRadius: 24,
                              background: dough.cardBg,
                              border: `1px solid ${dough.cardBorder}`,
                              boxShadow: dough.cardShadow,
                            }}
                            initial={{ opacity: 0, y: 14, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              type: "spring", stiffness: 320, damping: 20,
                              delay: 0.05 + i * 0.05,
                            }}
                            whileHover={{ scale: 1.03, y: -2, boxShadow: "0 4px 14px hsla(36, 30%, 60%, 0.18)" }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <span className="text-2xl">{card.icon}</span>
                            <span className="text-[13px] font-semibold" style={{ color: dough.textPrimary }}>
                              {card.label}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="involve"
                      className="absolute inset-0 overflow-y-auto px-7 py-5"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                    >
                      <p className="text-xs font-medium mb-4 text-center" style={{ color: dough.textSecondary }}>
                        Ways to participate
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {GET_INVOLVED_CARDS.map((card, i) => (
                          <motion.button
                            key={card.label}
                            onClick={() => send(card.question)}
                            className="flex flex-col items-center gap-2.5 p-5 cursor-pointer text-center"
                            style={{
                              borderRadius: 24,
                              background: dough.cardBg,
                              border: `1px solid ${dough.cardBorder}`,
                              boxShadow: dough.cardShadow,
                            }}
                            initial={{ opacity: 0, y: 14, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              type: "spring", stiffness: 320, damping: 20,
                              delay: 0.05 + i * 0.05,
                            }}
                            whileHover={{ scale: 1.03, y: -2, boxShadow: "0 4px 14px hsla(36, 30%, 60%, 0.18)" }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <span className="text-2xl">{card.icon}</span>
                            <span className="text-[13px] font-semibold" style={{ color: dough.textPrimary }}>
                              {card.label}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                )}
              </div>

              {/* ── QUICK ACTIONS + INPUT ── */}
              <motion.div
                className="shrink-0 px-7 pb-6 pt-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.3 }}
              >
                {/* persistent quick actions */}
                <div className="flex items-center gap-2.5 mb-3 justify-center">
                  {QUICK_ACTIONS.map((qa) => (
                    <motion.button
                      key={qa.label}
                      onClick={() => send(qa.question)}
                      disabled={isStreaming}
                      className="px-4 py-2 text-[11.5px] font-semibold cursor-pointer disabled:opacity-50"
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
                      {qa.label}
                    </motion.button>
                  ))}
                </div>

                {/* input bar */}
                <form onSubmit={handleSubmit} className="flex items-center gap-3.5">
                  <div className="relative flex-1">
                    <motion.div
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{ background: "radial-gradient(ellipse, hsla(5, 85%, 50%, 0.06) 0%, transparent 70%)" }}
                      animate={{ opacity: [0, 0.6, 0] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 12 }}
                    />
                    <input
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={placeholder}
                      disabled={isStreaming}
                      className="w-full px-6 py-4 text-[14px] outline-none disabled:opacity-60"
                      style={{
                        borderRadius: 100,
                        background: "hsla(36, 35%, 98%, 0.95)",
                        color: dough.textPrimary,
                        boxShadow: `inset 0 2px 8px hsla(36, 30%, 70%, 0.2), 0 1px 3px hsla(0,0%,0%,0.04), ${dough.bubbleHighlight}`,
                      }}
                    />
                  </div>
                  <motion.button
                    type="submit"
                    disabled={!input.trim() || isStreaming}
                    className="shrink-0 disabled:opacity-40 cursor-pointer flex items-center justify-center"
                    style={{
                      width: 52, height: 52, borderRadius: 100,
                      background: "linear-gradient(135deg, hsl(5, 85%, 52%) 0%, hsl(5, 80%, 46%) 100%)",
                      color: "hsl(0, 0%, 100%)",
                      boxShadow: "0 6px 20px hsla(5, 85%, 40%, 0.3), inset 0 1px 2px hsla(0, 0%, 100%, 0.2)",
                    }}
                    whileHover={{ scale: 1.12, y: -2 }}
                    whileTap={{ scale: 0.85 }}
                    aria-label="Send message"
                  >
                    <Send size={19} />
                  </motion.button>
                </form>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MoltoBenny;
