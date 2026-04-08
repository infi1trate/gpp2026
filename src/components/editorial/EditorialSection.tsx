import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface EditorialSectionProps {
  children: React.ReactNode;
  align?: "left" | "right" | "center";
  width?: "narrow" | "medium" | "wide";
  className?: string;
  id?: string;
}

const widthMap = {
  narrow: "max-w-xl",
  medium: "max-w-2xl",
  wide: "max-w-4xl",
};

const alignMap = {
  left: "mr-auto text-left",
  right: "ml-auto text-left",
  center: "mx-auto text-center",
};

const EditorialSection = ({
  children,
  align = "center",
  width = "medium",
  className,
  id,
}: EditorialSectionProps) => {
  return (
    <section id={id} className={cn("py-14 sm:py-20 md:py-24", className)}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 100, damping: 18 }}
        className={cn("px-5 sm:px-8 md:px-12", widthMap[width], alignMap[align])}
      >
        {children}
      </motion.div>
    </section>
  );
};

export default EditorialSection;
