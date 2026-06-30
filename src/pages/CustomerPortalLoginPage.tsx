import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { KeyRound, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Logo } from "@/components/Logo";
import { requestCustomerOtp } from "@/lib/api";

function sanitizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export default function CustomerPortalLoginPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const phoneDigits = sanitizePhone(phone);
    if (phoneDigits.length < 10) {
      setError("Enter a valid phone number (at least 10 digits).");
      return;
    }

    setLoading(true);
    try {
      const result = await requestCustomerOtp(phoneDigits);
      navigate(`/verify?id=${result.id}`, {
        state: result.dev_otp ? { devOtp: result.dev_otp } : undefined,
      });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Couldn't send the OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flow-shell">
      <div className="mb-6">
        <Logo />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 rounded-3xl bg-white p-5 shadow-card"
      >
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl tracking-wide text-ink-900">Customer portal</h1>
            <p className="mt-1 text-sm text-ink-600">
              Re-enter with your phone number and OTP to view your current reward status.
            </p>
          </div>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
        <Input
          label="Phone number"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="98765 43210"
          leading={<Phone className="h-4 w-4" />}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoFocus
        />

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-700"
          >
            {error}
          </motion.p>
        )}

        <div className="mt-auto pt-8">
          <Button type="submit" size="lg" loading={loading} className="w-full">
            Send OTP
          </Button>
          <Link
            to="/"
            className="mt-4 block text-center text-sm font-semibold text-ink-500 underline-offset-4 hover:text-ink-800 hover:underline"
          >
            New customer? Start registration
          </Link>
        </div>
      </form>
    </div>
  );
}
