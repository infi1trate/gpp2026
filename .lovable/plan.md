## Goal

When a bonus round begins (Pizza Blast, Sky Drop, Stack the Party), silence any in-flight audio from the prior hero/parachute/bus state so the bonus music and SFX aren't muddied by lingering parachute explosions, bus "molto bene" voice lines, bitcoin pickups, etc.

## Approach

Add a lightweight active-sound registry to `src/lib/audioPreloader.ts`, then call a new `stopAllSounds()` from the three bonus-start paths in `PizzaCounterContext.tsx`.

### 1. `src/lib/audioPreloader.ts`

- Maintain a `Set<HTMLAudioElement>` of currently playing instances.
- In `playSound`, register the audio element and auto-unregister on `ended`/`pause`.
- Export `stopAllSounds()` which iterates the set, calls `pause()`, sets `currentTime = 0`, and clears the set.
- Also export `stopSoundsByPath(paths: string[])` (optional helper) in case we later want surgical stops; not used initially but cheap.

This only affects sounds played through `playSound(...)` — that already covers parachute (`FallingPizzaBoxes`) and bus (`HeroBus`). The bonus components use `new Audio(...)` directly and manage their own lifecycle, so they're unaffected.

### 2. `src/contexts/PizzaCounterContext.tsx`

- Import `stopAllSounds`.
- Call `stopAllSounds()` at the top of each of the three bonus-start branches (right next to the existing `clearAllTimeouts()` / `clearP2Queue()` calls, before `setGameState("bonus_blast_intro" | "skydrop_intro" | "stack_intro")` and `emitBonusStart(...)`).

That single call point guarantees parachute/bus audio is cut the moment a bonus is committed, regardless of which component fired the last sound.

### 3. Out of scope

- Bonus-internal loops (tarantella in Blast/SkyDrop) are still owned by those components and torn down in their own cleanup — no change needed.
- Global sound toggle behavior is unchanged.
- No new PostHog events.

## Files touched

- `src/lib/audioPreloader.ts` — add registry + `stopAllSounds`.
- `src/contexts/PizzaCounterContext.tsx` — call `stopAllSounds()` in the 3 bonus-start handlers (lines ~537, ~592, ~624).
