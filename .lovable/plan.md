

## Fix: Globe Jump During Blast Intro

### Root Cause
The concentric rings (z-150) bloom at 600ms while the globe animation (z-11) takes 900ms to reach viewport center. The rings have a circular mask cutout centered at viewport center — so when rings appear and the globe is still off-center, the rings overlap parts of the globe, creating a visible "jump." Once the globe arrives at center (900ms), it aligns with the cutout and looks normal — appearing to "jump back."

Additionally, the `bonus_blast_active` game state fires at 950ms, which triggers effect cleanup that cancels the remaining entry phase timers (intro card, ready phase), skipping the "PIZZA BLAST BONUS" announcement entirely.

### Fix (2 files)

#### 1. PizzaBlastBonus.tsx — Delay rings until globe has settled
- Change `PHASE_FOCUS_DUR` from `600` to `1000` (100ms buffer after 900ms globe animation)
- This ensures the globe is fully centered before the rings SVG with its mask cutout appears

#### 2. PizzaCounterContext.tsx — Delay active transition to respect entry sequence
- Increase the `bonus_blast_active` timeout from `950ms` to `2500ms`
- This allows the full entry sequence to play out: focus (1000ms) → rings (300ms) → cannon (300ms) → intro (800ms) → ready — before the game starts
- The "PIZZA BLAST BONUS" intro card will now be visible as intended

### Timing summary (before → after)
```text
BEFORE:                         AFTER:
0ms    focus                    0ms    focus
600ms  rings (globe at 67%!)    1000ms rings (globe settled ✓)
900ms  cannon + globe arrives   1300ms cannon
950ms  blast_active (kills t3)  1600ms intro card
                                2400ms ready
                                2500ms blast_active
```

