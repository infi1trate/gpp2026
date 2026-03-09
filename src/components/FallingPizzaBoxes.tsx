import pizzabox from "@/assets/pizzabox.png";

interface FallingBox {
  left: string;
  size: string;
  delay: string;
  duration: string;
  mirrored: boolean;
  swayDuration: string;
  startAngle: number;
}

const boxes: FallingBox[] = [
  { left: "5%", size: "65px", delay: "0s", duration: "18s", mirrored: true, swayDuration: "2.5s", startAngle: -12 },
  { left: "15%", size: "35px", delay: "-4s", duration: "22s", mirrored: false, swayDuration: "3.8s", startAngle: 8 },
  { left: "28%", size: "45px", delay: "-10s", duration: "20s", mirrored: true, swayDuration: "2.2s", startAngle: -5 },
  { left: "42%", size: "30px", delay: "-6s", duration: "25s", mirrored: false, swayDuration: "4.1s", startAngle: 15 },
  { left: "55%", size: "40px", delay: "-14s", duration: "19s", mirrored: true, swayDuration: "3.0s", startAngle: -18 },
  { left: "68%", size: "50px", delay: "-2s", duration: "23s", mirrored: false, swayDuration: "3.5s", startAngle: 10 },
  { left: "78%", size: "35px", delay: "-8s", duration: "21s", mirrored: true, swayDuration: "2.8s", startAngle: -8 },
  { left: "88%", size: "42px", delay: "-12s", duration: "24s", mirrored: false, swayDuration: "4.5s", startAngle: 20 },
  { left: "95%", size: "30px", delay: "-16s", duration: "20s", mirrored: true, swayDuration: "2.0s", startAngle: -15 },
  { left: "35%", size: "28px", delay: "-19s", duration: "26s", mirrored: false, swayDuration: "3.3s", startAngle: 5 },
];

const FallingPizzaBoxes = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[1]" aria-hidden="true">
      {boxes.map((box, i) => (
        <div
          key={i}
          className="absolute animate-pizzabox-fall"
          style={{
            left: box.left,
            animationDelay: box.delay,
            animationDuration: box.duration,
          }}
        >
          <img
            src={pizzabox}
            alt=""
            className="animate-pizzabox-sway"
            style={{
              width: box.size,
              transform: `${box.mirrored ? "scaleX(-1)" : ""} rotate(${box.startAngle}deg)`,
              animationDuration: box.swayDuration,
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default FallingPizzaBoxes;
