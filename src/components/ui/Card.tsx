import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  /** Adds hover lift + shadow growth + tap feedback. */
  interactive?: boolean;
}

export function Card({ children, className, interactive = false }: CardProps) {
  const base = cn(
    "rounded-3xl border border-ink-100 bg-white shadow-card",
    interactive &&
      "transition-shadow duration-200 hover:shadow-card-hover hover:border-brand-200 cursor-pointer",
    className
  );

  if (interactive) {
    return (
      <motion.div
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 400, damping: 24 }}
        className={base}
      >
        {children}
      </motion.div>
    );
  }
  return <div className={base}>{children}</div>;
}
