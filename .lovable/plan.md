

## Shrink Coins + Replace Rotation with Sheen

### Changes

#### 1. Reduce coin size (`src/components/SkyDrop.tsx`)
- Change `ITEM_SIZE_BASE` from `120` to `30` (25% of current)

#### 2. Remove wobble rotation, add sheen overlay (`src/components/SkyDrop.tsx`)
- For non-bitcoin, non-risk, non-chest items (i.e. coins/basil/pepper/cheese): remove the `rotate(${wobbleRotate}deg)` transform
- Wrap the coin `<img>` in a container with `overflow: hidden` and `position: relative`
- Add a pseudo-element-style sheen overlay: a narrow angled white gradient `<div>` that sweeps across the coin on a looping CSS animation

#### 3. Add sheen keyframe (`src/index.css`)
```css
@keyframes coin-sheen {
  0%   { transform: translateX(-150%) skewX(-20deg); }
  100% { transform: translateX(250%) skewX(-20deg); }
}
```
Each coin gets a staggered `animation-delay` based on its `wobble` seed so they don't all flash in unison. The animation loops every ~2.5s with a pause built into the keyframe timing.

### Files to edit
- `src/components/SkyDrop.tsx` — size constant, remove rotation, add sheen div inside item container
- `src/index.css` — add `coin-sheen` keyframe

