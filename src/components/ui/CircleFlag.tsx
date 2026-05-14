import { CSSProperties } from "react";

/**
 * Convert a regional-indicator emoji flag (e.g. "🇳🇬") to an ISO 3166-1
 * alpha-2 country code (e.g. "ng"). Returns null if the input is not a
 * valid two-letter regional indicator pair.
 */
export function emojiFlagToIso(flag?: string | null): string | null {
  if (!flag) return null;
  const codes = Array.from(flag);
  if (codes.length < 2) return null;
  const base = 0x1f1e6;
  const a = (codes[0].codePointAt(0) ?? 0) - base;
  const b = (codes[1].codePointAt(0) ?? 0) - base;
  if (a < 0 || a > 25 || b < 0 || b > 25) return null;
  return String.fromCharCode(65 + a, 65 + b).toLowerCase();
}

interface CircleFlagProps {
  /** Either an emoji flag (🇳🇬) or a 2-letter ISO code (ng). */
  flag?: string | null;
  iso?: string | null;
  size?: number;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

/**
 * Cross-platform circular SVG flag. Uses the `circle-flags` library
 * served via jsDelivr so we don't ship the full set in the bundle.
 */
const CircleFlag = ({
  flag,
  iso,
  size = 16,
  className,
  style,
  title,
}: CircleFlagProps) => {
  const code = (iso ?? emojiFlagToIso(flag) ?? "xx").toLowerCase();
  const src = `https://cdn.jsdelivr.net/gh/HatScripts/circle-flags@latest/flags/${code}.svg`;
  return (
    <img
      src={src}
      alt={title ?? code.toUpperCase()}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        display: "inline-block",
        flexShrink: 0,
        objectFit: "cover",
        ...style,
      }}
    />
  );
};

export default CircleFlag;
