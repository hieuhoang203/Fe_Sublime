import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-white text-black hover:bg-white/90 hover:scale-[1.02]",
        destructive:
          "bg-[#f15e6c] text-white hover:bg-[#e24b5a] font-bold",
        outline:
          "border border-[#727272] bg-transparent text-white hover:border-white hover:bg-white/5",
        secondary:
          "bg-[#242424] text-white hover:bg-[#2a2a2a]",
        ghost: "rounded-md hover:bg-white/10 text-[#b3b3b3] hover:text-white",
        link: "text-[#b3b3b3] underline-offset-4 hover:underline hover:text-white",
        spotify:
          "bg-[#1ed760] hover:bg-[#3be477] hover:scale-[1.03] active:scale-[0.98] text-black font-bold rounded-full",
        spotifySecondary:
          "bg-transparent border border-[#727272] hover:border-white hover:scale-[1.02] text-white font-bold rounded-full",
        warning:
          "bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-full",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-9 w-9 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            {children}
          </div>
        ) : (
          children
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
