import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, LockKeyhole, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/Logo";
import { checkSetup, createAdmin } from "@/lib/api";

export default function AdminSetup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [alreadySetup, setAlreadySetup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const result = await checkSetup();
        if (result.complete) setAlreadySetup(true);
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await createAdmin(email, password);
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create admin.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-ink-900 text-ink-300">
        <p>Checking setup status…</p>
      </div>
    );
  }

  if (alreadySetup) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-ink-900 p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm text-center"
        >
          <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-gold-400">
            <LockKeyhole className="h-8 w-8" />
          </span>
          <h1 className="font-display text-2xl tracking-wide text-white">Admin already set up</h1>
          <p className="mt-2 text-ink-300">
            The first admin account has already been created. Use the login page to sign in.
          </p>
          <Button className="mt-6" onClick={() => navigate("/admin/login")}>
            Go to login
          </Button>
        </motion.div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-ink-900 p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm text-center"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white"
          >
            <CheckCircle2 className="h-8 w-8" />
          </motion.span>
          <h1 className="font-display text-2xl tracking-wide text-white">Admin created!</h1>
          <p className="mt-2 text-ink-300">
            Your admin account is ready. You can now sign in and manage customers.
          </p>
          <Button className="mt-6" onClick={() => navigate("/admin/login")}>
            Go to login
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-ink-900 p-4">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-600/30 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="relative w-full max-w-sm"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo tone="light" />
          <div className="mt-5 flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold-300 backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5" /> One-time Setup
          </div>
          <p className="mt-3 text-sm text-ink-300">
            Create the first admin account. This page locks after setup.
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleCreate} className="space-y-4">
            <Input
              label="Admin email"
              type="email"
              autoComplete="email"
              placeholder="admin@eatersstop.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-brand-300 bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-700"
              >
                {error}
              </motion.p>
            )}

            <Button type="submit" size="lg" loading={loading} className="w-full">
              Create admin account
            </Button>
          </form>
        </Card>

        <p className="mt-5 text-center text-xs text-ink-400">
          One-time setup. After this, this page locks itself out.
        </p>
      </motion.div>
    </div>
  );
}
