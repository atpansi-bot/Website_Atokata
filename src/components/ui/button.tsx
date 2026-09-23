import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold transition-[transform,background-color,color,box-shadow,opacity] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:not-disabled:scale-[0.97] min-h-11 px-5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-sm hover:opacity-95 active:scale-95",
        secondary: "bg-secondary text-secondary-foreground border border-border/80 hover:bg-white active:scale-95",
        outline: "bg-card text-foreground border-2 border-border/90 shadow-sm hover:border-primary/60 active:scale-95",
        ghost: "hover:bg-accent hover:text-accent-foreground rounded-lg",
        link: "h-auto min-h-0 px-0 text-primary underline-offset-4 hover:underline",
        pop: "bg-amber-400 text-amber-950 font-extrabold border-2 border-amber-900 shadow-[2px_2px_0px_#78350f] active:translate-x-[1px] active:translate-y-[1px]",
      },
      size: {
        default: "h-11",
        sm: "h-9 min-h-9 px-4 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "size-11 p-0 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { buttonVariants };
