import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";

interface OrbitPizza {
  id: number;
  startAngle: number;
  direction: 1 | -1;
}

let orbitId = 0;

const OrbitingPizzas = () => {
  const { bonusReady } = usePizzaCounter();
  const [pizzas, setPizzas] = useState<OrbitPizza[]>([]);

  useEffect(() => {
    if (bonusReady) {
      const newPizzas: OrbitPizza[] = [
        { id: ++orbitId, startAngle: Math.random() * 360, direction: 1 },
        { id: ++orbitId, startAngle: Math.random() * 360 + 180, direction: -1 },
      ];
      setPizzas(newPizzas);
      const timer = setTimeout(() => setPizzas([]), 800);
      return () => clearTimeout(timer);
    } else {
      setPizzas([]);
    }
  }, [bonusReady]);

  return (
    <AnimatePresence>
      {pizzas.map((p) => (
        <motion.span
          key={p.id}
          className="absolute pointer-events-none text-xl sm:text-2xl"
          style={{
            left: "50%",
            top: "50%",
          }}
          initial={{
            opacity: 0,
            x: Math.cos((p.startAngle * Math.PI) / 180) * 40,
            y: Math.sin((p.startAngle * Math.PI) / 180) * 40,
            scale: 0.5,
          }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [
              Math.cos((p.startAngle * Math.PI) / 180) * 40,
              Math.cos(((p.startAngle + p.direction * 90) * Math.PI) / 180) * 60,
              Math.cos(((p.startAngle + p.direction * 160) * Math.PI) / 180) * 50,
            ],
            y: [
              Math.sin((p.startAngle * Math.PI) / 180) * 40,
              Math.sin(((p.startAngle + p.direction * 90) * Math.PI) / 180) * 60,
              Math.sin(((p.startAngle + p.direction * 160) * Math.PI) / 180) * 50,
            ],
            scale: [0.5, 1.1, 0.7],
            rotate: [0, p.direction * 45, p.direction * 90],
          }}
          transition={{ duration: 0.8, ease: "easeOut", times: [0, 0.5, 1] }}
        >
          🍕
        </motion.span>
      ))}
    </AnimatePresence>
  );
};

export default OrbitingPizzas;
