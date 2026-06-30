import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Phone, AtSign, CalendarHeart, UserPlus, Store, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FlowHeader } from "@/components/FlowHeader";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { createCustomer, getCustomerOptions, getRewardSettings, type BranchWaiterOption } from "@/lib/api";

const TOTAL_STEPS = 4;

function sanitizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export default function ScanPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [dobAnniversary, setDobAnniversary] = useState("");
  const [eventType, setEventType] = useState("");
  const [address, setAddress] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [branch, setBranch] = useState("");
  const [branchOptions, setBranchOptions] = useState<BranchWaiterOption[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstCyclePercent, setFirstCyclePercent] = useState(10);

  const phoneDigits = sanitizePhone(phone);
  const phoneValid = phoneDigits.length >= 10;
  const selectedBranch = branchOptions.find((option) => option.name === branch) ?? null;
  const waiterOptions = selectedBranch?.waiters ?? [];

  useEffect(() => {
    let active = true;

    getCustomerOptions()
      .then((result) => {
        if (!active) return;
        setBranchOptions(result.branches);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load branches.");
      })
      .finally(() => {
        if (active) {
          setOptionsLoading(false);
        }
      });

    getRewardSettings()
      .then((settings) => {
        if (active) {
          setFirstCyclePercent(settings.first_cycle_discount_percent);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (branch && !selectedBranch) {
      setBranch("");
      setReferredBy("");
      return;
    }

    if (referredBy && !waiterOptions.includes(referredBy)) {
      setReferredBy("");
    }
  }, [branch, referredBy, selectedBranch, waiterOptions]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!phoneValid) {
      setError("Enter a valid phone number (at least 10 digits).");
      return;
    }

    if (!branch) {
      setError("Select a branch.");
      return;
    }

    setLoading(true);
    try {
      const result = await createCustomer(
        name.trim(),
        phoneDigits,
        instagram.trim(),
        dobAnniversary || undefined,
        eventType || undefined,
        address.trim() || undefined,
        referredBy.trim() || undefined,
        branch
      );

      navigate(`/verify?id=${result.id}`, {
        state: result.dev_otp ? { devOtp: result.dev_otp } : undefined,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flow-shell">
      {/* Hero offer banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="mb-6 flex items-center gap-4 overflow-hidden rounded-3xl bg-brand-gradient p-5 text-white shadow-brand"
      >
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-white/80">
            Scan & Save
          </p>
          <p className="font-display text-4xl leading-none tracking-wide">
            {firstCyclePercent}% OFF
          </p>
          <p className="mt-1 text-sm text-white/90">on your next visit</p>
        </div>
        <motion.span
          animate={{ rotate: [-8, 8, -8] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="rounded-2xl bg-white/15 px-3 py-2 font-display text-2xl text-gold-300 backdrop-blur"
        >
          🎟️
        </motion.span>
      </motion.div>

      <FlowHeader step={1} total={TOTAL_STEPS} title="Let's get you started" />

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="space-y-4"
        >
          <motion.div variants={fadeUp}>
            <Input
              label="Name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              leading={<User className="h-4 w-4" />}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </motion.div>
          <motion.div variants={fadeUp}>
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
            />
          </motion.div>
          <motion.div variants={fadeUp}>
            <Input
              label="Instagram ID"
              name="instagram"
              type="text"
              autoCapitalize="none"
              placeholder="your_handle"
              leading={<AtSign className="h-4 w-4" />}
              hint="So we can confirm you've followed us."
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
            />
          </motion.div>
          <motion.div variants={fadeUp}>
            <Input
              label="Birthday/Anniversary"
              name="dob_anniversary"
              type="date"
              leading={<CalendarHeart className="h-4 w-4" />}
              value={dobAnniversary}
              onChange={(e) => setDobAnniversary(e.target.value)}
              required
            />
          </motion.div>

          <motion.div variants={fadeUp}>
            <label htmlFor="event_type" className="mb-1.5 block text-sm font-semibold text-ink-700">
              Event Type
            </label>
            <div className="flex items-center rounded-2xl border-2 border-ink-100 bg-white transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15">
              <span className="flex items-center pl-3.5 text-ink-400 select-none">
                <CalendarHeart className="h-4 w-4" />
              </span>
              <select
                id="event_type"
                name="event_type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="h-13 w-full bg-transparent px-3.5 text-base font-medium text-ink-900 focus:outline-none"
                required
              >
                <option value="" disabled>Select event type</option>
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
              </select>
            </div>
          </motion.div>

          <motion.div variants={fadeUp}>
            <Input
              label="Address (Optional)"
              name="address"
              type="text"
              autoComplete="street-address"
              placeholder="Your address"
              leading={<MapPin className="h-4 w-4" />}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </motion.div>
          <motion.div variants={fadeUp}>
            <label htmlFor="branch" className="mb-1.5 block text-sm font-semibold text-ink-700">
              Select Branch
            </label>
            <div className="flex items-center rounded-2xl border-2 border-ink-100 bg-white transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15">
              <span className="flex items-center pl-3.5 text-ink-400 select-none">
                <Store className="h-4 w-4" />
              </span>
              <select
                id="branch"
                name="branch"
                value={branch}
                onChange={(e) => {
                  setBranch(e.target.value);
                  setReferredBy("");
                }}
                className="h-13 w-full bg-transparent px-3.5 text-base font-medium text-ink-900 focus:outline-none"
                required
                disabled={optionsLoading || branchOptions.length === 0}
              >
                <option value="">
                  {optionsLoading ? "Loading branches..." : "Select your branch"}
                </option>
                {branchOptions.map((option) => (
                  <option key={option.name} value={option.name}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          </motion.div>
          <motion.div variants={fadeUp}>
            <label htmlFor="referred_by" className="mb-1.5 block text-sm font-semibold text-ink-700">
              Referred By
            </label>
            <div className="flex items-center rounded-2xl border-2 border-ink-100 bg-white transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15">
              <span className="flex items-center pl-3.5 text-ink-400 select-none">
                <UserPlus className="h-4 w-4" />
              </span>
              <select
                id="referred_by"
                name="referred_by"
                value={referredBy}
                onChange={(e) => setReferredBy(e.target.value)}
                className="h-13 w-full bg-transparent px-3.5 text-base font-medium text-ink-900 focus:outline-none"
                disabled={!selectedBranch || waiterOptions.length === 0}
              >
                <option value="">
                  {!branch
                    ? "Select branch first"
                    : waiterOptions.length === 0
                    ? "No waiters added for this branch"
                    : "Select waiter"}
                </option>
                {waiterOptions.map((waiter) => (
                  <option key={waiter} value={waiter}>
                    {waiter}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-1.5 text-sm text-ink-400">
              Optional. Waiter names are shown based on the selected branch.
            </p>
          </motion.div>
        </motion.div>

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
            Continue
          </Button>
          <Link
            to="/portal"
            className="mt-4 block text-center text-sm font-semibold text-ink-500 underline-offset-4 hover:text-ink-800 hover:underline"
          >
            Already registered? Check my reward
          </Link>
          <p className="mt-3 text-center text-xs text-ink-400">
            By continuing you agree to our{" "}
            <a href="/terms" className="underline hover:text-ink-600">
              Terms & Conditions
            </a>{" "}
            and{" "}
            <a href="/privacy" className="underline hover:text-ink-600">
              Privacy Policy
            </a>
            . You also agree to receive a one-time verification code.
          </p>
        </div>
      </form>
    </div>
  );
}
