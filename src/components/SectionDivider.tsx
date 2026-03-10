interface SectionDividerProps {
  from?: string;
  to?: string;
  flip?: boolean;
}

const SectionDivider = ({
  from = "hsl(var(--background))",
  to = "hsl(var(--background))",
  flip = false,
}: SectionDividerProps) => {
  return (
    <div
      className="relative w-full h-8 md:h-12 -my-px pointer-events-none"
      style={{ background: from, transform: flip ? "scaleY(-1)" : undefined }}
    >
      <svg
        viewBox="0 0 1440 48"
        fill="none"
        className="absolute bottom-0 w-full h-full"
        preserveAspectRatio="none"
      >
        <path
          d="M0,48 C320,8 560,40 720,20 C880,0 1120,36 1440,12 L1440,48 L0,48Z"
          fill={to}
        />
      </svg>
    </div>
  );
};

export default SectionDivider;
