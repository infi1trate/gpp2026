

## Elevate the Countdown Number

Wrap the day count number ("44") in a small white pill/container to give it more visual presence and separation from the label text.

### Changes

**`src/components/Countdown.tsx`**
- Wrap the `{display}` number span in a small white container with soft rounded corners, subtle shadow, and slight padding
- Remove the gradient text fill from the number — use solid dark text instead for contrast against white
- Keep "days to go" as plain text beside the container
- Style: `background: white`, `border-radius: 8px`, `padding: 2px 10px`, soft `box-shadow`, inline-flex alignment

The result: a crisp white badge holding the number, sitting inline with the "days to go" label — subtle elevation without changing layout or structure.

