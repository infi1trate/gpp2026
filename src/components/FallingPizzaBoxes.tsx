import pizzabox from "@/assets/pizzabox.png";

interface FallingBox {
  left: string;
  size: string;
  opacity: number;
  delay: string;
  duration: string;
}

const boxes: FallingBox[] = [
  { left: "5%", size: "50px", opacity: 1, delay: "0s", duration: "18s" },
  { left: "15%", size: "35px", opacity: 1, delay: "-4s", duration: "22s" },
  { left: "28%", size: "45px", opacity: 1, delay: "-10s", duration: "20s" },
  { left: "42%", size: "30px", opacity: 1, delay: "-6s", duration: "25s" },
  { left: "55%", size: "40px", opacity: 1, delay: "-14s", duration: "19s" },
  { left: "68%", size: "50px", opacity: 1, delay: "-2s", duration: "23s" },
  { left: "78%", size: "35px", opacity: 1, delay: "-8s", duration: "21s" },
  { left: "88%", size: "42px", opacity: 1, delay: "-12s", duration: "24s" },
  { left: "95%", size: "30px", opacity: 1, delay: "-16s", duration: "20s" },
  { left: "35%", size: "28px", opacity: 1, delay: "-19s", duration: "26s" },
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
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default FallingPizzaBoxes;
