import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  ExternalLink,
  Gift,
  History,
  Home,
  Info,
  LogOut,
  Phone,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Store,
  TicketPercent,
  UserRound,
} from "lucide-react";
import { Badge, statusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Logo } from "@/components/Logo";
import { FACEBOOK_URL, getCustomerStatus, getRewardSettings, INSTAGRAM_URL, type Customer, type RewardSettings } from "@/lib/api";
import { cn } from "@/lib/utils";
import rewardCenterHero from "@/assets/reward-center-hero.svg";

type DashboardAction =
  | {
      title: string;
      body: string;
      label: string;
      to: string;
    }
  | {
      title: string;
      body: string;
      label: string;
      href: string;
    };

type SectionId = "overview" | "rewards" | "history" | "profile" | "support";

type NavItem = {
  id: SectionId;
  label: string;
  icon: typeof Home;
  mobilePrimary?: boolean;
};

const navItems: NavItem[] = [
  { id: "overview", label: "Home", icon: Home },
  { id: "history", label: "History", icon: History },
  { id: "rewards", label: "Reward", icon: TicketPercent, mobilePrimary: true },
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "support", label: "Support", icon: Info },
];

const DEFAULT_REWARD_SETTINGS: RewardSettings = {
  first_cycle_discount_percent: 10,
  loyalty_reward_percent: 10,
  loyalty_stamps_required: 5,
};

function formatDate(value: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatPhone(phone: string) {
  if (phone.length === 10) {
    return `${phone.slice(0, 5)} ${phone.slice(5)}`;
  }
  return phone;
}

function getNextAction(customer: Customer, rewardSettings: RewardSettings): DashboardAction {
  if (customer.status === "otp_verified") {
    return {
      title: "Follow our pages to unlock the next step",
      body: "Open Instagram and Facebook, follow both pages, then confirm to move your reward ahead.",
      label: "Follow now",
      to: `/follow?id=${customer.id}`,
    };
  }

  if (customer.status === "followed") {
    return {
      title: "Submit your first bill",
      body: `Enter the bill number from your first visit to activate the ${rewardSettings.first_cycle_discount_percent}% discount for your next dine-in.`,
      label: "Submit first bill",
      to: `/bill?id=${customer.id}`,
    };
  }

  if (customer.status === "eligible") {
    return {
      title: "Discount available for your next visit",
      body: `Your ${rewardSettings.first_cycle_discount_percent}% reward is active. Show this status at the counter on your next dine-in before billing at any Eaters Stop branch.`,
      label: "View reward card",
      to: `/success?id=${customer.id}`,
    };
  }

  if (customer.loyalty_reward_available) {
    return {
      title: `Your ${rewardSettings.loyalty_stamps_required}-visit reward is ready`,
      body: `You've completed ${rewardSettings.loyalty_stamps_required} valid dine-in stamps. Show your ${rewardSettings.loyalty_reward_percent}% loyalty reward at any Eaters Stop branch before billing.`,
      label: "View loyalty reward",
      to: `/success?id=${customer.id}&mode=loyalty`,
    };
  }

  return {
    title: customer.loyalty_stamps > 0 ? `Stamp progress: ${customer.loyalty_stamps}/${rewardSettings.loyalty_stamps_required}` : `Start your ${rewardSettings.loyalty_stamps_required}-visit loyalty cycle`,
    body:
      customer.loyalty_stamps > 0
        ? `Submit your next dine-in bill to keep building stamps. ${rewardSettings.loyalty_stamps_required - customer.loyalty_stamps} more valid visits unlock ${rewardSettings.loyalty_reward_percent}% reward.`
        : `Your first reward has been used. Submit a valid dine-in bill after each visit. Every ${rewardSettings.loyalty_stamps_required} stamps unlocks ${rewardSettings.loyalty_reward_percent}% reward.`,
    label: "Submit dine-in bill",
    to: `/bill?id=${customer.id}`,
  };
}

function hasRouteTarget(action: DashboardAction): action is Extract<DashboardAction, { to: string }> {
  return "to" in action;
}

function getRewardMessage(customer: Customer, rewardSettings: RewardSettings) {
  if (customer.status === "eligible") {
    return {
      title: `${rewardSettings.first_cycle_discount_percent}% discount ready`,
      body: "Available on your next visit.",
      tone: "green" as const,
    };
  }

  if (customer.status === "used") {
    return {
      title: customer.loyalty_reward_available ? `${rewardSettings.loyalty_stamps_required}-visit reward ready` : `${customer.loyalty_stamps}/${rewardSettings.loyalty_stamps_required} loyalty stamps`,
      body: customer.loyalty_reward_available
        ? `Your next ${rewardSettings.loyalty_reward_percent}% loyalty reward is available now. Ask staff to redeem it before billing.`
        : `${customer.loyalty_rewards_redeemed} loyalty rewards redeemed. Keep collecting stamps toward the next one.`,
      tone: "gold" as const,
    };
  }

  return {
    title: "Reward pending",
    body: `Finish the current steps to unlock your next-visit ${rewardSettings.first_cycle_discount_percent}% discount.`,
    tone: "amber" as const,
  };
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-ink-100 py-3 first:border-t-0 first:pt-0 last:pb-0">
      <span className="text-sm text-ink-500">{label}</span>
      <span className="text-right text-sm font-semibold text-ink-900">{value}</span>
    </div>
  );
}

function SectionHeading({ icon: Icon, title, subtitle }: { icon: typeof Home; title: string; subtitle: string }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <h2 className="font-display text-2xl tracking-wide text-ink-900">{title}</h2>
        <p className="mt-1 text-sm text-ink-600">{subtitle}</p>
      </div>
    </div>
  );
}

export default function CustomerDashboardPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get("id") ?? "0");

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [rewardSettings, setRewardSettings] = useState<RewardSettings>(DEFAULT_REWARD_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>("overview");

  useEffect(() => {
    if (!id) {
      navigate("/portal", { replace: true });
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getCustomerStatus(id)
      .then((data) => {
        if (active) {
          setCustomer(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load customer status.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    getRewardSettings()
      .then((settings) => {
        if (active) {
          setRewardSettings(settings);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [id, navigate]);

  const nextAction = useMemo(() => (customer ? getNextAction(customer, rewardSettings) : null), [customer, rewardSettings]);
  const reward = useMemo(() => (customer ? getRewardMessage(customer, rewardSettings) : null), [customer, rewardSettings]);

  function selectSection(id: SectionId) {
    setActiveSection(id);
  }

  function handleSignOut() {
    navigate("/portal", { replace: true });
  }

  if (loading) {
    return <div className="flow-shell" />;
  }

  if (error || !customer || !nextAction || !reward) {
    return (
      <div className="flow-shell">
        <div className="mb-6">
          <Logo />
        </div>
        <Card className="p-6 text-center">
          <p className="font-semibold text-ink-900">Couldn&apos;t load your dashboard</p>
          <p className="mt-2 text-sm text-ink-600">{error ?? "Please try the OTP flow again."}</p>
          <Button className="mt-6 w-full" onClick={() => navigate("/portal", { replace: true })}>
            Try again
          </Button>
        </Card>
      </div>
    );
  }

  const overviewSection = (
    <section>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="overflow-hidden p-0">
          <div className="bg-brand-gradient px-5 py-6 text-white sm:px-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/75">Customer dashboard</p>
                <h1 className="mt-2 font-display text-3xl tracking-wide sm:text-4xl">
                  {customer.status === "used" ? "Reward used successfully" : "Your current reward status"}
                </h1>
                <p className="mt-3 text-sm leading-6 text-white/90 sm:text-base">{nextAction.body}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Badge tone={statusTone(customer.status)} className="bg-white/15 px-3 py-1 text-white">
                  {customer.status.replace("_", " ")}
                </Badge>
                <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
                  <p className="text-xs uppercase tracking-[0.18em] text-white/70">Branch</p>
                  <p className="mt-1 text-sm font-semibold text-white">{customer.branch || "Not selected"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-3 sm:gap-4 sm:p-6">
            <div className="rounded-3xl bg-cream px-4 py-4">
              <div className="mb-2 flex items-center gap-2 text-ink-500">
                <CircleDot className="h-4 w-4" />
                <span className="text-sm font-semibold">Current stage</span>
              </div>
              <p className="text-lg font-bold capitalize text-ink-900">{customer.status.replace("_", " ")}</p>
              <p className="mt-1 text-sm text-ink-600">
                {customer.status === "used"
                  ? "Initial reward completed. Loyalty stamps now drive the next reward."
                  : "Live progress in your first reward cycle."}
              </p>
            </div>

            <div className="rounded-3xl bg-cream px-4 py-4">
              <div className="mb-2 flex items-center gap-2 text-ink-500">
                <ShieldCheck className="h-4 w-4" />
                <span className="text-sm font-semibold">Reward status</span>
              </div>
              <p className="text-lg font-bold text-ink-900">{reward.title}</p>
              <p className="mt-1 text-sm text-ink-600">{reward.body}</p>
            </div>

            <div className="rounded-3xl bg-cream px-4 py-4">
              <div className="mb-2 flex items-center gap-2 text-ink-500">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-semibold">Next action</span>
              </div>
              <p className="text-lg font-bold text-ink-900">{nextAction.title}</p>
              <p className="mt-1 text-sm text-ink-600">Use the reward center below to continue.</p>
            </div>
          </div>
        </Card>
      </motion.div>
    </section>
  );

  const rewardsSection = (
    <section>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="h-full p-5 sm:p-6">
          <SectionHeading
            icon={Gift}
            title="Reward center"
            subtitle="The main action surface for your current offer, retention messages, and next visit guidance."
          />

          <div className="rounded-[28px] bg-ink-950 p-5 text-white shadow-brand sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">Primary CTA</p>
                <p className="mt-2 text-2xl font-bold tracking-tight">{nextAction.title}</p>
                <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">{nextAction.body}</p>
                {hasRouteTarget(nextAction) ? (
                  <Button className="mt-5 w-full sm:w-auto" onClick={() => navigate(nextAction.to)} variant="gold">
                    {nextAction.label}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <a href={nextAction.href} target="_blank" rel="noopener noreferrer" className="inline-block w-full sm:w-auto">
                    <Button className="mt-5 w-full sm:w-auto" variant="gold">
                      {nextAction.label}
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                )}
              </div>

              <div className="relative mx-auto w-full max-w-[420px] lg:mx-0 lg:w-[44%] lg:max-w-none">
                <div className="absolute right-4 top-4 z-10">
                  <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm", reward.tone === "green" ? "bg-emerald-500/20 text-emerald-300" : reward.tone === "gold" ? "bg-gold-500/20 text-gold-300" : "bg-white/10 text-white")}>
                    <TicketPercent className="h-6 w-6" />
                  </span>
                </div>
                <img
                  src={rewardCenterHero}
                  alt="Reward illustration showing a dining offer card, discount ticket, and reward details"
                  className="h-auto w-full rounded-[24px] border border-white/10 bg-white/5 object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              <p className="font-semibold text-ink-900">Discount status</p>
              <p className="mt-2">{reward.body}</p>
            </div>
            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              <p className="font-semibold text-ink-900">Redemption note</p>
              <p className="mt-2">
                {customer.status === "eligible"
                  ? "Show this page or the reward screen before billing on your next dine-in at any Eaters Stop branch."
                  : customer.status === "used"
                  ? customer.loyalty_reward_available
                    ? `Your ${rewardSettings.loyalty_reward_percent}% loyalty reward is ready to redeem at any branch before billing.`
                    : `Submit one valid dine-in bill per visit. At ${rewardSettings.loyalty_stamps_required} stamps, your next reward unlocks.`
                  : "Finish your current steps to activate the next-visit discount."}
              </p>
            </div>
          </div>

          {customer.status === "used" && (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-3xl border border-gold-200 bg-gold-50 p-4 text-sm text-gold-900">
                {customer.loyalty_reward_available
                  ? `Your loyalty cycle completed. Use this ${rewardSettings.loyalty_reward_percent}% reward, then the next ${rewardSettings.loyalty_stamps_required}-visit cycle begins again.`
                  : `Current loyalty progress: ${customer.loyalty_stamps}/${rewardSettings.loyalty_stamps_required} valid dine-in stamps.`}
              </div>
              <div className="rounded-3xl border border-brand-200 bg-white p-4 text-sm text-ink-700">
                Watch for your birthday special, flash offers, and future loyalty updates.
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </section>
  );

  const historySection = (
    <section>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
        <Card className="h-full p-5 sm:p-6">
          <SectionHeading
            icon={History}
            title="History"
            subtitle="Track the registration, bill submission, and redemption path for this reward cycle."
          />
          <InfoRow label="First bill submitted" value={customer.initial_bill_number ? `${customer.initial_bill_number}${customer.initial_bill_amount ? ` (₹${customer.initial_bill_amount})` : ''}` : "Pending"} />
          <InfoRow
            label="Redemption status"
            value={
              customer.discount_used
                ? `Used${customer.redemption_bill_number ? ` (${customer.redemption_bill_number})` : ""}`
                : customer.discount_eligible
                ? "Available for next visit"
                : "Not unlocked yet"
            }
          />
          <InfoRow label="Loyalty stamps" value={`${customer.loyalty_stamps}/${rewardSettings.loyalty_stamps_required}`} />
          <InfoRow
            label="Loyalty rewards redeemed"
            value={String(customer.loyalty_rewards_redeemed || 0)}
          />
          <InfoRow label="Created date" value={formatDate(customer.created_at)} />
          <InfoRow label={customer.event_type || "Event Date"} value={formatDate(customer.dob_anniversary)} />
        </Card>
      </motion.div>
    </section>
  );

  const profileSection = (
    <section>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Card className="h-full p-5 sm:p-6">
          <SectionHeading
            icon={UserRound}
            title="Profile summary"
            subtitle="The verified profile connected to this OTP-based customer portal entry."
          />
          <InfoRow label="Name" value={customer.name || "-"} />
          <InfoRow label="Phone" value={formatPhone(customer.phone_number)} />
          <InfoRow label="Instagram" value={customer.instagram_id || "-"} />
          <InfoRow label="Branch" value={customer.branch || "-"} />
          <InfoRow label="Referred by" value={customer.referred_by || "-"} />
        </Card>
      </motion.div>
    </section>
  );

  const supportSection = (
    <section>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
        <Card className="p-5 sm:p-6">
          <SectionHeading
            icon={Info}
            title="Support & info"
            subtitle="Redemption guidance, branch notes, and occasion-based engagement in one place."
          />

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              <div className="mb-2 flex items-center gap-2 font-semibold text-ink-900">
                <ReceiptText className="h-4 w-4" />
                How to redeem
              </div>
              {customer.status === "eligible"
                ? `On your next visit, show this page or the reward card before billing to claim your ${rewardSettings.first_cycle_discount_percent}% discount.`
                : customer.status === "used"
                ? customer.loyalty_reward_available
                  ? `Your ${rewardSettings.loyalty_reward_percent}% loyalty reward is ready. Show this reward screen before billing at any Eaters Stop branch.`
                  : `Submit one valid dine-in bill after each visit. The ${rewardSettings.loyalty_stamps_required}${rewardSettings.loyalty_stamps_required === 1 ? "st" : rewardSettings.loyalty_stamps_required === 2 ? "nd" : rewardSettings.loyalty_stamps_required === 3 ? "rd" : "th"} stamp unlocks your next reward.`
                : "Finish the current action shown in the reward center. Once eligible, your next dine-in becomes the redemption visit."}
            </div>

            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              <div className="mb-2 flex items-center gap-2 font-semibold text-ink-900">
                <Store className="h-4 w-4" />
                Branch note
              </div>
              {customer.branch
                ? `Registered branch: ${customer.branch}. Your eligible reward can still be redeemed at any Eaters Stop branch.`
                : "Branch details appear here after registration with branch selection."}
            </div>

            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              <div className="mb-2 flex items-center gap-2 font-semibold text-ink-900">
                <CalendarDays className="h-4 w-4" />
                Occasion offers
              </div>
              Birthday and anniversary surprises are separate from this first reward cycle and can be surfaced here later.
            </div>

            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              <div className="mb-2 flex items-center gap-2 font-semibold text-ink-900">
                <Phone className="h-4 w-4" />
                Stay connected
              </div>
              Follow Instagram and Facebook for flash offers, revisit announcements, and next-cycle updates.
            </div>
          </div>
        </Card>
      </motion.div>
    </section>
  );

  const mobileSections: Record<SectionId, JSX.Element> = {
    overview: (
      <div className="space-y-4">
        {overviewSection}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <Card className="p-5 sm:p-6">
            <SectionHeading
              icon={Store}
              title="Branch snapshot"
              subtitle="Quick branch-aware context for support and repeat visits."
            />
            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              {customer.branch
                ? `You registered with ${customer.branch}. Your eligible offer can be availed at any Eaters Stop branch.`
                : "Your selected branch appears here once registration is completed with branch details."}
            </div>
          </Card>
        </motion.div>
      </div>
    ),
    rewards: rewardsSection,
    history: historySection,
    profile: profileSection,
    support: (
      <div className="space-y-4">
        {supportSection}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-5 sm:p-6">
            <SectionHeading
              icon={CheckCircle2}
              title="Quick links"
              subtitle="Useful shortcuts without leaving the dashboard structure."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <a href="/terms" className="rounded-3xl border border-ink-100 bg-white px-4 py-4 text-sm font-semibold text-ink-800 transition hover:border-brand-200 hover:text-brand-700">
                Terms & conditions
              </a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="rounded-3xl border border-ink-100 bg-white px-4 py-4 text-sm font-semibold text-ink-800 transition hover:border-brand-200 hover:text-brand-700">
                Instagram offers
              </a>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="rounded-3xl border border-ink-100 bg-white px-4 py-4 text-sm font-semibold text-ink-800 transition hover:border-brand-200 hover:text-brand-700 sm:col-span-2">
                Facebook updates
              </a>
            </div>
          </Card>
        </motion.div>
      </div>
    ),
  };

  const desktopSections: Record<SectionId, JSX.Element> = {
    overview: (
      <div className="space-y-4">
        {overviewSection}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <Card className="p-5 sm:p-6">
            <SectionHeading
              icon={Store}
              title="Branch snapshot"
              subtitle="Quick branch-aware context for support and repeat visits."
            />
            <div className="rounded-3xl bg-cream p-4 text-sm text-ink-600">
              {customer.branch
                ? `You registered with ${customer.branch}. Your eligible offer can be availed at any Eaters Stop branch.`
                : "Your selected branch appears here once registration is completed with branch details."}
            </div>
          </Card>
        </motion.div>
      </div>
    ),
    rewards: rewardsSection,
    history: historySection,
    profile: profileSection,
    support: (
      <div className="space-y-4">
        {supportSection}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-5 sm:p-6">
            <SectionHeading
              icon={CheckCircle2}
              title="Quick links"
              subtitle="Useful shortcuts without leaving the dashboard structure."
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <a href="/terms" className="rounded-3xl border border-ink-100 bg-white px-4 py-4 text-sm font-semibold text-ink-800 transition hover:border-brand-200 hover:text-brand-700">
                Terms & conditions
              </a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="rounded-3xl border border-ink-100 bg-white px-4 py-4 text-sm font-semibold text-ink-800 transition hover:border-brand-200 hover:text-brand-700">
                Instagram offers
              </a>
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="rounded-3xl border border-ink-100 bg-white px-4 py-4 text-sm font-semibold text-ink-800 transition hover:border-brand-200 hover:text-brand-700 sm:col-span-2">
                Facebook updates
              </a>
            </div>
          </Card>
        </motion.div>
      </div>
    ),
  };

  return (
    <div className="min-h-[100dvh] bg-cream-radial pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-white/60 bg-cream/90 backdrop-blur-xl md:hidden">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3 md:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <Logo />
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-sm font-semibold text-ink-900">
                  {customer.name || "Customer portal"}
                </p>
                <p className="truncate text-xs text-ink-500">{formatPhone(customer.phone_number)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectSection("rewards")}
                className="hidden rounded-2xl border border-ink-200 bg-white px-4 py-2 text-sm font-semibold text-ink-700 transition hover:border-brand-200 hover:text-brand-700 md:inline-flex"
              >
                Reward center
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 rounded-2xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink-800"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>

        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="md:hidden">{mobileSections[activeSection]}</div>

        <div className="hidden md:grid md:grid-cols-[260px_minmax(0,1fr)] md:gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="sticky top-6 h-fit">
            <Card className="overflow-hidden p-0">
              <div className="bg-ink-950 px-4 py-4 text-white">
                <div className="rounded-2xl bg-white px-4 py-3 text-ink-900">
                  <Logo />
                </div>
              </div>

              <div className="space-y-2 p-3 pt-2">
                <div className="rounded-2xl border border-ink-100 bg-cream px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-400">Customer menu</p>
                  <p className="mt-1 truncate text-base font-bold text-ink-900">
                    {customer.name?.trim() || "Customer portal"}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink-600">
                    {formatPhone(customer.phone_number)}
                  </p>
                </div>

                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectSection(item.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition",
                        isActive
                          ? "bg-brand-600 text-white shadow-brand-sm"
                          : "text-ink-600 hover:bg-cream hover:text-ink-900"
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      <ChevronRight className={cn("h-4 w-4", isActive ? "text-white" : "text-ink-300")} />
                    </button>
                  );
                })}

                <div className="my-2 border-t border-ink-100" />

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-brand-700 transition hover:bg-brand-50 hover:text-brand-800"
                >
                  <LogOut className="h-5 w-5 shrink-0" />
                  <span className="flex-1">Sign out</span>
                  <ChevronRight className="h-4 w-4 text-brand-300" />
                </button>
              </div>
            </Card>
          </aside>

          <div>{desktopSections[activeSection]}</div>
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/60 bg-white/90 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-end gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;

            if (item.mobilePrimary) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectSection(item.id)}
                  className="-mt-8 flex flex-col items-center"
                >
                  <span
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-full border-4 border-white shadow-brand transition",
                      isActive ? "bg-brand-600 text-white" : "bg-ink-900 text-white"
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="mt-1 text-[11px] font-semibold text-ink-700">{item.label}</span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectSection(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold transition",
                  isActive ? "text-brand-700" : "text-ink-500"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "text-brand-700")} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
