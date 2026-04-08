import * as React from "react";

interface StatBlockProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
}

/**
 * Game-UI stat block: icon + bold number + small uppercase label.
 * Uses the data font for numbers and consistent spacing.
 */
const StatBlock: React.FC<StatBlockProps> = ({ icon, value, label }) => (
  <div
    className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl min-w-[72px]"
    style={{
      background: "hsla(var(--foreground) / 0.04)",
      border: "1px solid hsla(var(--foreground) / 0.06)",
    }}
  >
    <span className="text-sm leading-none opacity-70">{icon}</span>
    <span
      className="font-data-xl text-lg leading-none font-bold"
      style={{ color: "hsl(var(--foreground))" }}
    >
      {value}
    </span>
    <span
      className="font-data text-[8px] tracking-widest uppercase leading-none"
      style={{ color: "hsl(var(--muted-foreground))" }}
    >
      {label}
    </span>
  </div>
);

export { StatBlock };
