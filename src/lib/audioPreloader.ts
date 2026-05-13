/** Pre-loaded audio cache – avoids first-click latency */
const cache = new Map<string, HTMLAudioElement>();

const PRELOAD_PATHS = [
  "/sounds/pizza-explosion.mp3",
  "/sounds/moltobene.ogg",
  "/sounds/globalpizzaparty.ogg",
  "/sounds/wow.mp3",
  "/sounds/power-up.mp3",
  "/sounds/bitcoin-collect.mp3",
  "/sounds/tarantella.mp3",
  "/sounds/pizza-box-open.mp3",
];

let preloaded = false;

/** Call once (e.g. on first user interaction or after mount) */
export function preloadAudio() {
  if (preloaded) return;
  preloaded = true;
  for (const path of PRELOAD_PATHS) {
    const el = new Audio(path);
    el.preload = "auto";
    el.load();
    cache.set(path, el);
  }
}

/** Check localStorage for sound preference */
function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem("gpp-sound") !== "off";
  } catch {
    return true;
  }
}

/**
 * Play a sound effect with minimal latency.
 * Returns the HTMLAudioElement for further control (volume, playbackRate).
 * Respects the global sound toggle.
 */
export function playSound(
  path: string,
  opts?: { volume?: number; playbackRate?: number }
): HTMLAudioElement | null {
  if (!isSoundEnabled()) return null;

  const cached = cache.get(path);
  const audio = cached ? (cached.cloneNode() as HTMLAudioElement) : new Audio(path);
  if (opts?.volume !== undefined) audio.volume = opts.volume;
  if (opts?.playbackRate !== undefined) audio.playbackRate = opts.playbackRate;
  audio.play().catch(() => {});
  return audio;
}
