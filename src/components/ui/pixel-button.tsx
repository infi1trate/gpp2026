import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * 32-bit styled CTA button. Chunky, beveled, with a hard offset shadow that
 * "presses in" on active. Used as the unified CTA across the entire site.
 *
 * Visual rules:
 *  - Uppercase, wide letter-spacing, Fredoka/Hub display font
 *  - Solid color block with a 4px "shadow stack" beneath (no blur)
 *  - Top inner highlight + bottom inner shade for a beveled, plastic-cartridge feel
 *  - On hover: lift up 2px (shadow grows). On active: press 4px (shadow disappears)
 *  - Never contains emoji — icons must be lucide-react SVGs
 */

const pixelButton = cva(
  [
    "relative inline-flex items-center justify-center gap-2 select-none",
    "font-display font-bold uppercase tracking-[0.08em] whitespace-nowrap",
    "transition-[transform,box-shadow,background-color] duration-150 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-60",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "active:translate-y-[3px] active:shadow-none",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: [
          "text-primary-foreground",
          "bg-[hsl(var(--primary))]",
          // beveled bg + 4px hard offset shadow
          "shadow-[0_4px_0_0_hsl(5_85%_30%),inset_0_2px_0_0_hsla(0,0%,100%,0.35),inset_0_-2px_0_0_hsla(0,0%,0%,0.18)]",
          "hover:-translate-y-[1px] hover:shadow-[0_5px_0_0_hsl(5_85%_30%),inset_0_2px_0_0_hsla(0,0%,100%,0.4),inset_0_-2px_0_0_hsla(0,0%,0%,0.18)]",
          "hover:bg-[hsl(5_85%_54%)]",
        ].join(" "),
        secondary: [
          "text-[hsl(220_35%_18%)]",
          // crisp white face with light-grey bevel + hairline ring so it reads on white bg too
          "bg-[hsl(0_0%_100%)]",
          "shadow-[0_4px_0_0_hsl(220_14%_70%),inset_0_0_0_1.5px_hsl(220_16%_82%),inset_0_2px_0_0_hsla(0,0%,100%,0.9),inset_0_-2px_0_0_hsla(220,15%,55%,0.18)]",
          "hover:-translate-y-[1px] hover:bg-[hsl(220_20%_98%)] hover:shadow-[0_5px_0_0_hsl(220_14%_70%),inset_0_0_0_1.5px_hsl(220_16%_80%),inset_0_2px_0_0_hsla(0,0%,100%,0.95),inset_0_-2px_0_0_hsla(220,15%,55%,0.18)]",
        ].join(" "),
        outline: [
          "text-[hsl(220_35%_18%)]",
          "bg-[hsl(0_0%_100%)]",
          "shadow-[0_4px_0_0_hsl(220_14%_70%),inset_0_0_0_1.5px_hsl(220_16%_82%),inset_0_2px_0_0_hsla(0,0%,100%,0.9),inset_0_-2px_0_0_hsla(220,15%,55%,0.18)]",
          "hover:-translate-y-[1px] hover:bg-[hsl(220_20%_98%)] hover:shadow-[0_5px_0_0_hsl(220_14%_70%),inset_0_0_0_1.5px_hsl(220_16%_80%),inset_0_2px_0_0_hsla(0,0%,100%,0.95),inset_0_-2px_0_0_hsla(220,15%,55%,0.18)]",
        ].join(" "),
        ghost: [
          "text-foreground/80 bg-transparent",
          "shadow-none hover:bg-foreground/5 active:translate-y-0",
        ].join(" "),
      },
      size: {
        sm: "h-9 px-4 text-[11px] rounded-[10px] [&_svg]:size-3.5",
        md: "h-11 px-6 text-[12px] rounded-[12px] [&_svg]:size-4",
        lg: "h-12 px-7 text-[13px] rounded-[14px] [&_svg]:size-4",
        xl: "h-14 px-9 text-[14px] sm:text-[15px] rounded-[16px] [&_svg]:size-[18px]",
      },
      block: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "lg",
      block: false,
    },
  },
);

export interface PixelButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof pixelButton> {
  asChild?: boolean;
}

const PixelButton = React.forwardRef<HTMLButtonElement, PixelButtonProps>(
  ({ className, variant, size, block, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(pixelButton({ variant, size, block }), className)}
        {...props}
      />
    );
  },
);
PixelButton.displayName = "PixelButton";

export { PixelButton, pixelButton };
