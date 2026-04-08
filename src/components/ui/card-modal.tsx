import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * CardModal — mid-level interaction modal.
 * Unified glass style: large radius, soft glass bg, backdrop blur, subtle border.
 * Animation: scale 0.96→1 + fade, 250ms ease-out.
 */

const CardModal = DialogPrimitive.Root;
const CardModalTrigger = DialogPrimitive.Trigger;
const CardModalClose = DialogPrimitive.Close;

const CardModalOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 transition-opacity duration-250 ease-out",
      "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className,
    )}
    style={{ background: "hsla(220, 20%, 10%, 0.18)" }}
    {...props}
  />
));
CardModalOverlay.displayName = "CardModalOverlay";

const CardModalContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <CardModalOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-md translate-x-[-50%] translate-y-[-50%] gap-4 p-6 sm:p-8",
        "duration-250 ease-out",
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-[0.96] data-[state=open]:zoom-in-[0.96]",
        className,
      )}
      style={{
        borderRadius: "var(--radius-modal)",
        background: "hsla(var(--glass-bg))",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid hsla(var(--glass-border))",
        boxShadow: "var(--glass-shadow)",
      }}
      {...props}
    >
      {children}
      <DialogPrimitive.Close className="absolute right-5 top-5 rounded-full p-1.5 opacity-50 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
CardModalContent.displayName = "CardModalContent";

const CardModalHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col space-y-1.5 text-center", className)} {...props} />
);
CardModalHeader.displayName = "CardModalHeader";

const CardModalFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 pt-2", className)} {...props} />
);
CardModalFooter.displayName = "CardModalFooter";

const CardModalTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-lg font-hub-display font-bold leading-none tracking-tight", className)}
    {...props}
  />
));
CardModalTitle.displayName = "CardModalTitle";

const CardModalDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
CardModalDescription.displayName = "CardModalDescription";

export {
  CardModal,
  CardModalTrigger,
  CardModalClose,
  CardModalOverlay,
  CardModalContent,
  CardModalHeader,
  CardModalFooter,
  CardModalTitle,
  CardModalDescription,
};
