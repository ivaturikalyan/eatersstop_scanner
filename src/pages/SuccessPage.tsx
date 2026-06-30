import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Sparkles, TicketPercent } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";
import { getRewardSettings } from "@/lib/api";

// Lightweight confetti — 14 pieces, no dependency.
const CONFETTI = Array.from({ length: 14 }).map((_, i) => ({
  id: i,
  left: `${(i / 14) * 100}%`,
  delay: (i % 7) * 0.08,
  rotate: (i * 37) % 360,
  color: ["#e11d2a", "#f5b301", "#141416", "#f23a41"][i % 4],
  size: 6 + (i % 3) * 3,
}));

export default function SuccessPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const mode = params.get("mode") === "loyalty" ? "loyalty" : "first-cycle";
  const [firstCyclePercent, setFirstCyclePercent] = useState(10);
  const [loyaltyRewardPercent, setLoyaltyRewardPercent] = useState(10);
  const [loyaltyStampsRequired, setLoyaltyStampsRequired] = useState(5);

  useEffect(() => {
    if (!params.get("id")) navigate("/");
  }, [params, navigate]);

  useEffect(() => {
    getRewardSettings()
      .then((settings) => {
        setFirstCyclePercent(settings.first_cycle_discount_percent);
        setLoyaltyRewardPercent(settings.loyalty_reward_percent);
        setLoyaltyStampsRequired(settings.loyalty_stamps_required);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flow-shell relative overflow-hidden">
      {/* Confetti burst */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2">
        {CONFETTI.map((c) => (
          <motion.span
            key={c.id}
            initial={{ y: -20, x: 0, opacity: 1, rotate: 0 }}
            animate={{ y: 320, rotate: c.rotate, opacity: [1, 1, 0] }}
            transition={{ duration: 1.8, delay: c.delay, ease: "easeOut" }}
            style={{ left: c.left, width: c.size, height: c.size * 1.4, background: c.color }}
            className="absolute top-0 rounded-sm"
          />
        ))}
      </div>

      <div className="mb-6">
        <Logo />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        {/* Big check badge */}
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
          className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 shadow-brand"
        >
          <motion.span
            className="absolute inset-0 rounded-full border-4 border-emerald-300/50"
            initial={{ scale: 1, opacity: 0.6 }}
            animate={{ scale: [1, 1.25], opacity: [0.6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, delay: 0.3 }}
          />
          <Check className="h-12 w-12 text-white" strokeWidth={3} />
        </motion.div>

        {/* Offer ticket */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.35, type: "spring", stiffness: 260, damping: 20 }}
          className="dot-grid relative w-full max-w-xs overflow-hidden rounded-3xl border-2 border-dashed border-ink-200 bg-white p-6 shadow-card"
        >
          <span className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-cream" />
          <span className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-cream" />
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gradient text-white">
            <TicketPercent className="h-6 w-6" />
          </span>
          <p className="text-xs font-bold uppercase tracking-widest text-ink-400">
            {mode === "loyalty" ? "You unlocked" : "You earned"}
          </p>
          <p className="font-display text-5xl tracking-wide text-brand-600">
            {mode === "loyalty" ? `${loyaltyRewardPercent}% OFF` : `${firstCyclePercent}% OFF`}
          </p>
          <p className="mt-2 text-sm text-ink-600">
            {mode === "loyalty" ? `after ${loyaltyStampsRequired} dine-in stamps` : "on your next visit"}
          </p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 flex items-center gap-1.5 text-sm text-ink-500"
        >
          <Sparkles className="h-4 w-4 text-gold-500" />
          {mode === "loyalty"
            ? "Show this reward screen at the counter before billing to claim your loyalty reward."
            : "Show this screen at the counter next time."}
        </motion.p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="pt-8"
      >
        <Button
          size="lg"
          variant="gold"
          className="w-full"
          onClick={() => navigate(mode === "loyalty" ? `/customer?id=${params.get("id")}` : "/")}
        >
          Done
        </Button>
      </motion.div>
    </div>
  );
}
