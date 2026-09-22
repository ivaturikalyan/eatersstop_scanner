import { useState } from "react";
import { motion } from "framer-motion";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/Logo";
import { login } from "@/lib/api";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log("=== FORM SUBMITTED ===");
    console.log("Email:", email);
    console.log("Password length:", password.length);
    
    setError(null);
    setLoading(true);
    try {
      console.log("Attempting login...");
      const result = await login(email, password);
      console.log("Login successful:", result);
      console.log("Token saved, redirecting to /admin");
      // Use window.location to force a full page navigation
      // This ensures the auth state is properly re-evaluated
      window.location.href = "/admin";
    } catch (err: unknown) {
      console.error("Login failed:", err);
      setError(err instanceof Error ? err.message : "Login failed.");
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-ink-900 p-4">
      {/* Decorative brand glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-600/30 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-gold-500/20 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="relative w-full max-w-sm"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo tone="light" />
          <div className="mt-5 flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold-300 backdrop-blur">
            <LockKeyhole className="h-3.5 w-3.5" /> Admin Console
          </div>
          <p className="mt-3 text-sm text-ink-300">Sign in to manage customers</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="Enter your admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              Sign in
            </Button>
          </form>
        </Card>

        <p className="mt-5 text-center text-xs text-ink-400">
          First time?{" "}
          <a href="/admin/setup" className="font-bold text-gold-400 hover:text-gold-300">
            Set up admin account
          </a>
        </p>
      </motion.div>
    </div>
  );
}
