import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";

export function FlowHeader({
  step,
  total,
  title,
}: {
  step: number;
  total: number;
  title: string;
}) {
  const pct = Math.round((step / total) * 100);
  return (
    <header className="mb-7">
      <div className="mb-4 flex items-center justify-between">
        <Logo />
        <span className="rounded-full bg-ink-900 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
          Step {step}
          <span className="text-ink-400">/{total}</span>
        </span>
      </div>

      {/* Brand progress bar with animated fill */}
      <div className="progress-track">
        <motion.div
          className="progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="mt-6 font-display text-3xl leading-[1.05] tracking-wide text-ink-900"
      >
        {title}
      </motion.h1>
    </header>
  );
}
