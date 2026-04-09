import { useRef, useState, useEffect } from "react";
import cloud1 from "@/assets/cloud1.png";
import cloud2 from "@/assets/cloud2.png";
import { useInViewport, usePrefersReducedMotion } from "@/hooks/use-performance";

function useBlastState(): string {
  try {
    // Dynamic import to avoid crash when outside provider
    const { usePizzaCounter } = require("@/contexts/PizzaCounterContext");
    const { blastState } = usePizzaCounter();
    return blastState;
  } catch {
    return "hero_default";
  }
}

interface Cloud {
  src: string;
  top: string;
  left: string;
  width: string;
  opacity: number;
  delay: string;
  duration: string;
}

const clouds: Cloud[] = [
  { src: cloud1, top: "6%", left: "90%", width: "140px", opacity: 0.35, delay: "0s", duration: "80s" },
  { src: cloud2, top: "18%", left: "70%", width: "100px", opacity: 0.2, delay: "-15s", duration: "70s" },
  { src: cloud1, top: "38%", left: "110%", width: "160px", opacity: 0.3, delay: "-5s", duration: "90s" },
  { src: cloud2, top: "55%", left: "80%", width: "90px", opacity: 0.18, delay: "-25s", duration: "75s" },
  { src: cloud1, top: "72%", left: "95%", width: "130px", opacity: 0.25, delay: "-35s", duration: "85s" },
  { src: cloud2, top: "88%", left: "105%", width: "100px", opacity: 0.2, delay: "-10s", duration: "78s" },
];

const FloatingClouds = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInViewport(ref);
  const reduced = usePrefersReducedMotion();
  const blastState = useBlastState();
  const bonusActive = blastState !== "hero_default";

  if (reduced || bonusActive) return null;

  return (
    <div
      ref={ref}
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 w-full hidden sm:block"
      aria-hidden="true"
    >
      {clouds.map((cloud, i) => (
        <img
          key={i}
          src={cloud.src}
          alt=""
          className="absolute animate-cloud-drift will-change-transform"
          loading="lazy"
          style={{
            top: cloud.top,
            left: cloud.left,
            width: cloud.width,
            opacity: cloud.opacity,
            animationDelay: cloud.delay,
            animationDuration: cloud.duration,
            animationPlayState: inView ? "running" : "paused",
          }}
        />
      ))}
    </div>
  );
};

export default FloatingClouds;
