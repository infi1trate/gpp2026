import { useState, useEffect } from "react";
import { TYPING_PHRASES, PLACEHOLDERS } from "./bennyData";

export function useRotatingPhrase(active: boolean) {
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

export function useRotatingPlaceholder() {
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
