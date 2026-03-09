import pizzabox from "@/assets/pizzabox.png";

interface FallingBox {
  left: string;
  size: string;
  delay: string;
  duration: string;
  mirrored: boolean;
}

const boxes: FallingBox[] = [
  { left: "5%", size: "65px", delay: "0s", duration: "18s", mirrored: true },
  { left: "15%", size: "35px", delay: "-4s", duration: "22s", mirrored: false },
  { left: "28%", size: "45px", delay: "-10s", duration: "20s", mirrored: true },
  { left: "42%", size: "30px", delay: "-6s", duration: "25s", mirrored: false },
  { left: "55%", size: "40px", delay: "-14s", duration: "19s", mirrored: true },
  { left: "68%", size: "50px", delay: "-2s", duration: "23s", mirrored: false },
  { left: "78%", size: "35px", delay: "-8s", duration: "21s", mirrored: true },
  { left: "88%", size: "42px", delay: "-12s", duration: "24s", mirrored: false },
  { left: "95%", size: "30px", delay: "-16s", duration: "20s", mirrored: true },
  { left: "35%", size: "28px", delay: "-19s", duration: "26s", mirrored: false },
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
              transform: box.mirrored ? "scaleX(-1)" : "none",
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default FallingPizzaBoxes;
