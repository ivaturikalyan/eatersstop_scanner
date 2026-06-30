import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { HandHeart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";

export default function AlreadyUsedPage() {
  const navigate = useNavigate();

  return (
    <div className="flow-shell">
      <div className="mb-6">
        <Logo />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <motion.span
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gold-100 text-gold-700"
        >
          <HandHeart className="h-10 w-10" />
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-display text-3xl tracking-wide text-ink-900"
        >
          You've already used your discount
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-3 max-w-xs text-ink-600"
        >
          This first-cycle offer has already been used. Re-enter through the OTP
          customer portal to view your status and current branch messaging.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 w-full"
        >
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => navigate("/portal", { replace: true })}
          >
            Open customer portal
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
