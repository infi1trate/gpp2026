/* ─── Molto Benny – shared data & constants ─── */

export const TYPING_PHRASES = [
  "kneading an answer…",
  "checking the pizza archives…",
  "adding extra cheese…",
  "thinking with my third eye…",
  "warming up the oven…",
  "tossing the dough of knowledge…",
];

export const GREETINGS = [
  "Ciao! I'm Benny — your pizza-powered guide. Ask me anything about PizzaDAO! 🍕",
  "Buongiorno! Benny here. What would you like to know about the Global Pizza Party?",
  "¡Hola! I'm Molto Benny. Let's talk pizza, parties, and community! 🎉",
  "Bonjour! Benny at your service. Ask me about Bitcoin Pizza Day, lore, or how to join!",
  "Molto bene! I'm Benny. Ask me about PizzaDAO, Rare Pizzas, or pizza culture. 🍕",
];

export const PLACEHOLDERS = [
  "Ask Benny about pizza, parties, or lore…",
  "What's the Global Pizza Party?",
  "Tell me about Bitcoin Pizza Day…",
  "How do I host a pizza party?",
  "What are Rare Pizzas?",
  "Ask me anything pizza…",
];

export const PRESET_CHIPS: { label: string; color: string; border: string }[] = [
  { label: "What is PizzaDAO?", color: "hsla(30, 55%, 93%, 0.9)", border: "hsla(30, 40%, 85%, 0.5)" },
  { label: "When is the Global Pizza Party?", color: "hsla(5, 50%, 94%, 0.9)", border: "hsla(5, 40%, 87%, 0.5)" },
  { label: "Why did Bitcoin Pizza Day start?", color: "hsla(45, 55%, 93%, 0.9)", border: "hsla(45, 40%, 85%, 0.5)" },
  { label: "What are Rare Pizzas?", color: "hsla(280, 35%, 94%, 0.9)", border: "hsla(280, 25%, 87%, 0.5)" },
  { label: "How do I host a party?", color: "hsla(150, 35%, 93%, 0.9)", border: "hsla(150, 25%, 86%, 0.5)" },
  { label: "How do I get involved?", color: "hsla(15, 55%, 93%, 0.9)", border: "hsla(15, 40%, 85%, 0.5)" },
  { label: "Why pizza?", color: "hsla(200, 35%, 94%, 0.9)", border: "hsla(200, 25%, 87%, 0.5)" },
  { label: "Tell me the lore", color: "hsla(320, 30%, 94%, 0.9)", border: "hsla(320, 20%, 87%, 0.5)" },
];

export const EVENT_HELP_CARDS = [
  { label: "Find a party", icon: "🔍", question: "How do I find a pizza party near me?" },
  { label: "When is it?", icon: "📅", question: "When is the Global Pizza Party?" },
  { label: "What cities?", icon: "🌍", question: "What cities are included in the Global Pizza Party?" },
  { label: "What happens?", icon: "🎉", question: "What happens at a pizza party?" },
];

export const GET_INVOLVED_CARDS = [
  { label: "Host a party", icon: "🍕", question: "How do I host a pizza party?" },
  { label: "Partner with PizzaDAO", icon: "🤝", question: "How can I partner with PizzaDAO?" },
  { label: "Join the community", icon: "💬", question: "How do I join the PizzaDAO community?" },
  { label: "Rare Pizzas", icon: "🎨", question: "What are Rare Pizzas?" },
];

export const QUICK_ACTIONS = [
  { label: "When is the party?", question: "When is the Global Pizza Party?" },
  { label: "Find a party near me", question: "How do I find a pizza party near me?" },
  { label: "🍕 Send pizza to a friend", question: "__SEND_PIZZA__" },
];

export type BennyTab = "ask" | "event" | "involve";

export const TABS: { id: BennyTab; label: string }[] = [
  { id: "ask", label: "Ask Benny" },
  { id: "event", label: "Event Help" },
  { id: "involve", label: "Get Involved" },
];

export const OFF_TOPIC_HINTS = [
  "outside my pizza jurisdiction",
  "only licensed in pizza",
  "dough-brain isn't wired",
  "not in my pizza wheelhouse",
  "beyond my pizza expertise",
];

export function looksOffTopic(text: string): boolean {
  return OFF_TOPIC_HINTS.some((h) => text.toLowerCase().includes(h));
}

/* ─── doughy color palette ─── */
export const dough = {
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
  tabBg: "hsla(36, 30%, 91%, 0.5)",
  tabActive: "hsla(36, 40%, 98%, 0.95)",
  tabActiveShadow: "0 2px 8px hsla(5, 70%, 50%, 0.1), 0 1px 3px hsla(0,0%,0%,0.06), inset 0 1px 0 hsla(0,0%,100%,0.5)",
  cardBg: "hsla(36, 35%, 96%, 0.9)",
  cardBorder: "hsla(36, 25%, 88%, 0.45)",
  cardShadow: "0 2px 8px hsla(36, 30%, 70%, 0.1), inset 0 1px 0 hsla(0,0%,100%,0.5)",
};
