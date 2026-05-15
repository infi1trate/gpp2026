import cloud1 from "@/assets/cloud1.png";
import cloud2 from "@/assets/cloud2.png";

interface SectionDividerProps {
  flip?: boolean;
  variant?: "wave" | "cloud";
}

const SectionDivider = ({ flip = false, variant = "wave" }: SectionDividerProps) => {
  if (variant === "cloud") {
    return (
      <div className="relative w-full h-12 md:h-20 -my-px pointer-events-none overflow-hidden" style={{ transform: flip ? "scaleY(-1)" : undefined }}>
        <img src={cloud1} alt="" aria-hidden loading="lazy" decoding="async" className="absolute left-[10%] bottom-0 w-32 md:w-48 opacity-60" />
        <img src={cloud2} alt="" aria-hidden loading="lazy" decoding="async" className="absolute left-[50%] bottom-1 w-24 md:w-36 opacity-40" />
        <img src={cloud1} alt="" aria-hidden loading="lazy" decoding="async" className="absolute right-[5%] bottom-0 w-28 md:w-40 opacity-50" />
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-10 md:h-16 -my-px pointer-events-none"
      style={{ transform: flip ? "scaleY(-1)" : undefined }}
    >
      <svg
        viewBox="0 0 1440 64"
        fill="none"
        className="absolute bottom-0 w-full h-full"
        preserveAspectRatio="none"
      >
        <path
          d="M0,64 C240,20 480,52 720,32 C960,12 1200,48 1440,24 L1440,64 L0,64Z"
          fill="hsl(var(--background))"
          fillOpacity="0.5"
        />
        <path
          d="M0,64 C360,40 600,56 840,36 C1080,16 1300,50 1440,32 L1440,64 L0,64Z"
          fill="hsl(var(--background))"
        />
      </svg>
    </div>
  );
};

export default SectionDivider;
