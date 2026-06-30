import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FlowHeader } from "@/components/FlowHeader";
import { verifyOtp } from "@/lib/api";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 4;

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const id = Number(params.get("id") ?? "0");

  const devOtp = (location.state as { devOtp?: string } | null)?.devOtp ?? null;

  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (!id) navigate("/");
  }, [id, navigate]);

  function setDigit(i: number, v: string) {
    const ch = v.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    if (ch && i < 5) inputs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text.length) {
      e.preventDefault();
      const next = Array(6).fill("");
      for (let i = 0; i < text.length; i++) next[i] = text[i];
      setDigits(next);
      inputs.current[Math.min(text.length, 5)]?.focus();
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!id) return;

    const code = digits.join("");
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(id, code);
      navigate(`/customer?id=${id}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flow-shell">
      <FlowHeader step={2} total={TOTAL_STEPS} title="Verify your number" />

      {devOtp && (
        <div className="mb-4 rounded-2xl border border-gold-300 bg-gold-50 px-4 py-3 text-sm text-gold-800">
          <p className="font-bold">🛠 Dev mode</p>
          <p>
            Your OTP is <span className="font-mono text-base font-extrabold">{devOtp}</span>
          </p>
        </div>
      )}

      <form onSubmit={handleVerify} className="flex flex-1 flex-col">
        <div className="mb-7 flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <p className="text-ink-600">
            We sent a 6-digit code to your phone. Enter it below to continue.
          </p>
        </div>

        <div className="flex justify-between gap-2" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <motion.input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              inputMode="numeric"
              maxLength={1}
              animate={d ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.25 }}
              className={cn(
                "h-15 w-12 rounded-2xl border-2 bg-white text-center font-display text-2xl text-ink-900 transition-colors focus:outline-none focus:ring-4 focus:ring-brand-500/15",
                d ? "border-brand-500 bg-brand-50" : "border-ink-100 focus:border-brand-500"
              )}
              aria-label={`Digit ${i + 1}`}
            />
          ))}
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-700"
          >
            {error}
          </motion.p>
        )}

        <div className="mt-auto pt-8">
          <Button type="submit" size="lg" loading={loading} className="w-full">
            Verify code
          </Button>
          <button
            type="button"
            onClick={() => navigate(`/`)}
            className="mt-4 flex w-full items-center justify-center gap-1.5 text-center text-sm font-semibold text-ink-500 hover:text-ink-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Wrong number? Start over
          </button>
        </div>
      </form>
    </div>
  );
}
