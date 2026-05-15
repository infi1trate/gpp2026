// Lightweight global flag for "user is actively searching".
// Consumers (FallingPizzaBoxes, HeroBus) fade out while true and
// resume a few seconds after it flips back to false.
import { useEffect, useState } from "react";

const RESUME_DELAY_MS = 2500;

let active = false;
let resumeTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<(v: boolean) => void>();

function emit() {
  listeners.forEach((l) => l(active));
}

export function setSearchActive(next: boolean) {
  if (next) {
    if (resumeTimer) {
      clearTimeout(resumeTimer);
      resumeTimer = null;
    }
    if (!active) {
      active = true;
      emit();
    }
  } else {
    // Defer the "resume" so brief blur/refocus doesn't flicker the floats.
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      resumeTimer = null;
      if (active) {
        active = false;
        emit();
      }
    }, RESUME_DELAY_MS);
  }
}

export function useSearchActive(): boolean {
  const [v, setV] = useState(active);
  useEffect(() => {
    listeners.add(setV);
    setV(active);
    return () => {
      listeners.delete(setV);
    };
  }, []);
  return v;
}
