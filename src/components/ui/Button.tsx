import { forwardRef, type ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-brand-sm",
  gold: "bg-gold-500 text-ink-900 hover:bg-gold-400 active:bg-gold-600 shadow-brand-sm",
  secondary:
    "bg-white text-ink-700 border border-ink-200 hover:bg-cream hover:border-ink-300",
  ghost: "bg-transparent text-ink-500 hover:bg-ink-100/70 hover:text-ink-800",
  danger: "bg-ink-900 text-white hover:bg-ink-800 active:bg-black",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm rounded-xl",
  md: "h-11 px-5 text-sm rounded-xl",
  lg: "h-13 px-6 text-base rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", size = "md", loading, className = "", children, disabled, ...rest },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        // tap squish + hover lift (icons-badges: squash & stretch, anticipation)
        whileTap={{ scale: 0.96 }}
        whileHover={{ y: -1 }}
        transition={{ type: "spring", stiffness: 500, damping: 22 }}
        disabled={disabled || loading}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 font-bold tracking-tight transition-colors duration-150",
          "disabled:cursor-not-allowed disabled:opacity-50 focus-ring overflow-hidden",
          variants[variant],
          sizes[size],
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        {/* Glossy sheen on primary/gold */}
        {(variant === "primary" || variant === "gold") && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
        )}
        {loading && (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        )}
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
