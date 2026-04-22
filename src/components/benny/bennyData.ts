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

/* ─── doughy palette + 32-bit retro tokens ─── */
export const dough = {
  bg: "linear-gradient(180deg, hsl(36, 45%, 96%) 0%, hsl(30, 35%, 94%) 100%)",
  bgSolid: "hsl(36, 40%, 95%)",
  surface: "hsl(36, 38%, 94%)",
  bubbleBg: "hsl(36, 40%, 97%)",
  bubbleBorder: "hsl(30, 28%, 78%)",
  bubbleHighlight: "inset 0 1px 0 hsla(0, 0%, 100%, 0.7)",
  textPrimary: "hsl(220, 30%, 15%)",
  textSecondary: "hsl(220, 15%, 50%)",
  accent: "hsl(5, 85%, 50%)",
  accentSoft: "hsl(15, 75%, 95%)",
  accentBorder: "hsl(5, 65%, 70%)",
  accentText: "hsl(5, 75%, 40%)",
  insetShadow: "inset 0 2px 0 hsla(36, 30%, 70%, 0.18)",

  /* Retro 32-bit chunky shadows (hard offsets, no blur) */
  panelShadow:
    "0 6px 0 0 hsl(30, 28%, 75%), 0 22px 50px -16px hsla(220, 35%, 18%, 0.35)",
  panelBorder: "2px solid hsl(30, 30%, 78%)",
  panelHighlight: "inset 0 2px 0 hsla(0, 0%, 100%, 0.55)",

  /* Tab bar */
  tabBg: "hsl(36, 32%, 90%)",
  tabBorder: "2px solid hsl(30, 28%, 80%)",
  tabActive: "hsl(36, 45%, 99%)",
  tabActiveShadow:
    "0 2px 0 0 hsl(5, 60%, 70%), inset 0 1px 0 hsla(0,0%,100%,0.7)",

  /* Cards (Event Help / Get Involved) */
  cardBg: "hsl(36, 40%, 97%)",
  cardBorder: "hsl(30, 28%, 80%)",
  cardShadow:
    "0 3px 0 0 hsl(30, 25%, 78%), inset 0 1px 0 hsla(0,0%,100%,0.7)",

  /* Chip / quick action */
  chipShadow:
    "0 2px 0 0 hsl(5, 50%, 75%), inset 0 1px 0 hsla(0,0%,100%,0.6)",

  /* Input */
  inputBg: "hsl(36, 45%, 99%)",
  inputBorder: "2px solid hsl(30, 28%, 78%)",
  inputShadow:
    "inset 0 2px 0 hsla(30, 25%, 70%, 0.25), 0 1px 0 hsla(0,0%,100%,0.6)",

  /* Send button (red CTA) */
  sendShadow:
    "0 4px 0 0 hsl(5, 70%, 35%), 0 8px 18px -6px hsla(5, 85%, 30%, 0.4), inset 0 1px 0 hsla(0,0%,100%,0.25)",
};
