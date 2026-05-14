import { CSSProperties, useState, type SyntheticEvent } from "react";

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
  /** Rendered px size; SVG scales sharply on any DPR. */
  size?: number;
  className?: string;
  style?: CSSProperties;
  /** Accessible label, typically the country name. */
  title?: string;
  /** Mark as decorative (hidden from screen readers). */
  decorative?: boolean;
}

// Pinned to a stable version (instead of @latest) so the CDN can serve
// long-lived cached responses and the browser can hit its disk cache.
const CDN_BASE =
  "https://cdn.jsdelivr.net/gh/HatScripts/circle-flags@0.0.2/flags";

const FALLBACK_BG = "hsl(var(--muted))";

/**
 * Cross-platform circular SVG flag.
 *
 * - Vector SVG: stays sharp on any device-pixel-ratio.
 * - Explicit width/height + matching CSS box: prevents layout shift.
 * - `loading="lazy"` + `decoding="async"`: defers offscreen flags.
 * - Falls back to a neutral disk if the country code is unknown.
 */
const CircleFlag = ({
  flag,
  iso,
  size = 16,
  className,
  style,
  title,
  decorative,
}: CircleFlagProps) => {
  const code = (iso ?? emojiFlagToIso(flag) ?? "").toLowerCase();
  const [errored, setErrored] = useState(false);
  const hasCode = code.length === 2 && !errored;

  const baseStyle: CSSProperties = {
    width: size,
    height: size,
    minWidth: size,
    minHeight: size,
    borderRadius: "50%",
    display: "inline-block",
    flexShrink: 0,
    objectFit: "cover",
    verticalAlign: "middle",
    backgroundColor: FALLBACK_BG,
    ...style,
  };

  // Empty/unknown code → render a neutral placeholder disk so spacing
  // and alignment stay identical to the resolved state.
  if (!hasCode) {
    return (
      <span
        aria-hidden={decorative || !title ? true : undefined}
        aria-label={!decorative && title ? title : undefined}
        role={!decorative && title ? "img" : undefined}
        className={className}
        style={baseStyle}
      />
    );
  }

  const handleError = (_e: SyntheticEvent<HTMLImageElement>) => {
    setErrored(true);
  };

  return (
    <img
      src={`${CDN_BASE}/${code}.svg`}
      alt={decorative ? "" : title ?? code.toUpperCase()}
      aria-hidden={decorative ? true : undefined}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={handleError}
      className={className}
      style={baseStyle}
    />
  );
};

export default CircleFlag;
