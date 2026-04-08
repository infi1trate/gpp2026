/** Pre-loaded audio cache – avoids first-click latency */
const cache = new Map<string, HTMLAudioElement>();

const PRELOAD_PATHS = [
  "/sounds/pizza-explosion.mp3",
  "/sounds/moltobene.ogg",
  "/sounds/globalpizzaparty.ogg",
  "/sounds/wow.mp3",
  "/sounds/power-up.mp3",
  "/sounds/bitcoin-collect.mp3",
];

let preloaded = false;

/** Call once (e.g. on first user interaction or after mount) */
export function preloadAudio() {
  if (preloaded) return;
  preloaded = true;
  for (const path of PRELOAD_PATHS) {
    const el = new Audio(path);
    el.preload = "auto";
    // Trigger browser to actually fetch the data
    el.load();
    cache.set(path, el);
  }
}

/**
 * Play a sound effect with minimal latency.
 * Returns the HTMLAudioElement for further control (volume, playbackRate).
 */
export function playSound(
  path: string,
  opts?: { volume?: number; playbackRate?: number }
): HTMLAudioElement {
  // Clone from cached element for overlapping plays, or create fresh
  const cached = cache.get(path);
  const audio = cached ? (cached.cloneNode() as HTMLAudioElement) : new Audio(path);
  if (opts?.volume !== undefined) audio.volume = opts.volume;
  if (opts?.playbackRate !== undefined) audio.playbackRate = opts.playbackRate;
  audio.play().catch(() => {});
  return audio;
}
