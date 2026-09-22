import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  RotateCw,
  LogOut,
  Cake,
  Gift,
  Users,
  TicketCheck,
  TrendingUp,
  X,
  Plus,
  Trash2,
  Store,
  Settings,
  Mail,
  Lock,
  Percent,
  Download,
} from "lucide-react";
import {
  listCustomers,
  exportAllCustomers,
  redeemCustomer,
  logout,
  getBirthdays,
  getTopReferrals,
  getReferralReports,
  exportReferralReports,
  getBranchWaiters,
  saveBranchWaiters,
  getAdminProfile,
  updateAdminProfile,
  getAdminRewardSettings,
  saveAdminRewardSettings,
  getDashboardStats,
  type Customer,
  type PaginationInfo,
  type BirthdayResponse,
  type ReferralEntry,
  type BranchWaiterOption,
  type AdminProfile,
  type RewardSettings,
  type DashboardStats,
  getFinancialYearSetting,
  updateFinancialYearSetting,
} from "@/lib/api";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/Logo";
import { popIn } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/Input";

type CustomerStatus = Customer["status"];
type AdminSection = "dashboard" | "branch-settings" | "reward-settings" | "filters-data" | "referral-reports" | "profile-settings";

const MONTHS = [
  { value: "", label: "All Months" },
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [branchFilter, setBranchFilter] = useState<string>("");
  const [monthFilter, setMonthFilter] = useState<string>("");
  const [yearFilter, setYearFilter] = useState<string>("");
  const [activeSection, setActiveSection] = useState<AdminSection>("dashboard");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [redeemRow, setRedeemRow] = useState<Customer | null>(null);
  const [bill, setBill] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [birthdays, setBirthdays] = useState<BirthdayResponse | null>(null);
  const [referrals, setReferrals] = useState<ReferralEntry[]>([]);
  const [branchWaiters, setBranchWaiters] = useState<BranchWaiterOption[]>([]);
  const [newBranchName, setNewBranchName] = useState("");
  const [waiterDrafts, setWaiterDrafts] = useState<Record<string, string>>({});
  const [savingBranchWaiters, setSavingBranchWaiters] = useState(false);
  const [branchWaiterError, setBranchWaiterError] = useState<string | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [profileEmail, setProfileEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [rewardSettings, setRewardSettings] = useState<RewardSettings>({
    first_cycle_discount_percent: 10,
    loyalty_reward_percent: 10,
    loyalty_stamps_required: 5,
  });
  const [rewardSettingsError, setRewardSettingsError] = useState<string | null>(null);
  const [rewardSettingsSuccess, setRewardSettingsSuccess] = useState<string | null>(null);
  const [savingRewardSettings, setSavingRewardSettings] = useState(false);

  const [financialYearStartMonth, setFinancialYearStartMonth] = useState<number>(4);
  const [financialYearSuccess, setFinancialYearSuccess] = useState<string | null>(null);
  const [savingFinancialYear, setSavingFinancialYear] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  
  // Referral Reports state - Initialize with current month/year
  const currentDate = new Date();
  const [referralReportData, setReferralReportData] = useState<Customer[]>([]);
  const [referralReportPagination, setReferralReportPagination] = useState<PaginationInfo | null>(null);
  const [referralReportPage, setReferralReportPage] = useState(1);
  const [referralReportBranch, setReferralReportBranch] = useState<string>("");
  const [referralReportWaiter, setReferralReportWaiter] = useState<string>("");
  const [referralReportMonth, setReferralReportMonth] = useState<string>(String(currentDate.getMonth() + 1));
  const [referralReportYear, setReferralReportYear] = useState<string>(String(currentDate.getFullYear()));
  const [loadingReferralReport, setLoadingReferralReport] = useState(false);
  const [downloadingReferralReport, setDownloadingReferralReport] = useState(false);
  const [referralReportInitialLoaded, setReferralReportInitialLoaded] = useState(false);
  
  // Initialize referral filters to current month/year
  const [referralMonthFilter, setReferralMonthFilter] = useState<string>(String(currentDate.getMonth() + 1));
  const [referralYearFilter, setReferralYearFilter] = useState<string>(String(currentDate.getFullYear()));

  // Helper function to format date in IST (database stores UTC)
  const formatDateIST = (dateString: string) => {
    // Database stores UTC, so parse it as UTC and convert to IST
    const utcDate = new Date(dateString + ' UTC');
    return utcDate.toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  async function load() {
    setLoading(true);
    setError(null); // Clear any previous errors
    try {
      const result = await listCustomers(
        search || undefined,
        statusFilter || undefined,
        branchFilter || undefined,
        monthFilter || undefined,
        yearFilter || undefined,
        page,
        20
      );
      setRows(result.data);
      setPagination(result.pagination);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load customers.";
      setError(msg);
      if (msg.toLowerCase().includes("unauthorized")) {
        navigate("/admin/login");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadReferrals() {
    try {
      const data = await getTopReferrals(
        referralMonthFilter || undefined,
        referralYearFilter || undefined
      );
      setReferrals(data);
    } catch (err) {
      console.error('Failed to load referrals:', err);
    }
  }

  useEffect(() => {
    getBirthdays()
      .then((data) => {
        console.log('Birthday API response:', data);
        setBirthdays(data);
      })
      .catch((err) => {
        console.error('Birthday API error:', err);
      });
    loadReferrals();
    getBranchWaiters().then(setBranchWaiters).catch(() => {});
    getAdminProfile()
      .then((profile) => {
        setAdminProfile(profile);
        setProfileEmail(profile.email);
      })
      .catch(() => {});
    getAdminRewardSettings().then(setRewardSettings).catch(() => {});
    getFinancialYearSetting().then((data) => setFinancialYearStartMonth(data.financial_year_start_month)).catch(() => {});
    getDashboardStats()
      .then((data) => {
        console.log('Dashboard stats loaded:', data);
        setStats(data);
      })
      .catch((err) => {
        console.error('Dashboard stats error:', err);
      });
  }, []);

  useEffect(() => {
    loadReferrals();
  }, [referralMonthFilter, referralYearFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-load referral report data when switching to that section
  useEffect(() => {
    if (activeSection === "referral-reports" && !referralReportInitialLoaded) {
      setReferralReportInitialLoaded(true);
      loadReferralReport();
    }
  }, [activeSection]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-reload when filters change (reset to page 1)
  useEffect(() => {
    if (referralReportInitialLoaded) {
      setReferralReportPage(1);
      loadReferralReport();
    }
  }, [referralReportBranch, referralReportWaiter, referralReportMonth, referralReportYear]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-reload when page changes
  useEffect(() => {
    if (referralReportInitialLoaded && referralReportPage > 1) {
      loadReferralReport();
    }
  }, [referralReportPage]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setPage(1);
    setError(null);
    const t = setTimeout(() => load(), 300);
    return () => clearTimeout(t);
  }, [search, statusFilter, branchFilter, monthFilter, yearFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  async function signOut() {
    await logout();
    navigate("/admin/login");
  }

  async function handleRedeem() {
    if (!redeemRow) return;
    setSaving(true);
    setError(null);
    try {
      await redeemCustomer(redeemRow.id, bill.trim());
      setRedeemRow(null);
      setBill("");
      await load();
      getBirthdays().then(setBirthdays).catch(() => {});
      loadReferrals();
      getDashboardStats()
        .then((data) => {
          console.log('Stats reloaded after redeem:', data);
          setStats(data);
        })
        .catch((err) => {
          console.error('Stats reload error:', err);
        });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to redeem.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveFinancialYear() {
    setSavingFinancialYear(true);
    setFinancialYearSuccess(null);
    try {
      const saved = await updateFinancialYearSetting(financialYearStartMonth);
      setFinancialYearStartMonth(saved.financial_year_start_month);
      setFinancialYearSuccess("Financial year start month updated successfully.");
      setTimeout(() => setFinancialYearSuccess(null), 3000);
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setSavingFinancialYear(false);
    }
  }

  async function handleDownloadCSV() {
    setDownloading(true);
    try {
      // Fetch ALL customers with current filters (no pagination limit)
      const allCustomers = await exportAllCustomers(
        search || undefined,
        statusFilter || undefined,
        branchFilter || undefined,
        monthFilter || undefined,
        yearFilter || undefined
      );

      // Convert to CSV
      const headers = [
        "ID",
        "Name",
        "Phone",
        "Instagram",
        "Birthday/Anniversary",
        "Event Type",
        "Address",
        "Referred By",
        "Branch",
        "Status",
        "Initial Bill",
        "Loyalty Stamps",
        "Loyalty Rewards Redeemed",
        "Created At",
      ];

      const csvRows = [
        headers.join(","),
        ...allCustomers.map((customer) =>
          [
            customer.id,
            `"${customer.name || ""}"`,
            customer.phone_number,
            `"${customer.instagram_id || ""}"`,
            customer.dob_anniversary || "",
            `"${customer.event_type || ""}"`,
            `"${(customer.address || "").replace(/"/g, '""')}"`,
            `"${customer.referred_by || ""}"`,
            `"${customer.branch || ""}"`,
            customer.status,
            customer.initial_bill_number || "",
            customer.loyalty_stamps,
            customer.loyalty_rewards_redeemed,
            formatDateIST(customer.created_at),
          ].join(",")
        ),
      ];

      const csvContent = csvRows.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      // Generate filename with current filters
      const filterParts = [];
      if (search) filterParts.push(`search-${search.substring(0, 10)}`);
      if (statusFilter) filterParts.push(`status-${statusFilter}`);
      if (branchFilter) filterParts.push(`branch-${branchFilter.replace(/\s+/g, "-")}`);
      if (monthFilter) filterParts.push(`month-${monthFilter}`);
      if (yearFilter) filterParts.push(`year-${yearFilter}`);

      const filename = `eatersstop-customers${filterParts.length > 0 ? `-${filterParts.join("-")}` : ""}-${new Date().toISOString().split("T")[0]}.csv`;

      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: unknown) {
      console.error("Download failed:", err);
      setError(err instanceof Error ? err.message : "Failed to download CSV.");
    } finally {
      setDownloading(false);
    }
  }

  async function loadReferralReport() {
    setLoadingReferralReport(true);
    try {
      const result = await getReferralReports(
        referralReportBranch || undefined,
        referralReportWaiter || undefined,
        referralReportMonth || undefined,
        referralReportYear || undefined,
        referralReportPage,
        50
      );
      setReferralReportData(result.data);
      setReferralReportPagination(result.pagination);
    } catch (err) {
      console.error('Failed to load referral report:', err);
      setError(err instanceof Error ? err.message : "Failed to load referral report.");
    } finally {
      setLoadingReferralReport(false);
    }
  }

  async function handleDownloadReferralReport() {
    setDownloadingReferralReport(true);
    try {
      const data = await exportReferralReports(
        referralReportBranch || undefined,
        referralReportWaiter || undefined,
        referralReportMonth || undefined,
        referralReportYear || undefined
      );

      // Convert to CSV
      const headers = [
        "ID",
        "Name",
        "Phone",
        "Instagram",
        "Birthday/Anniversary",
        "Event Type",
        "Address",
        "Referred By",
        "Branch",
        "Status",
        "Initial Bill",
        "Loyalty Stamps",
        "Loyalty Rewards Redeemed",
        "Created At",
      ];

      const csvRows = [
        headers.join(","),
        ...data.map((customer) =>
          [
            customer.id,
            `"${customer.name || ""}"`,
            customer.phone_number,
            `"${customer.instagram_id || ""}"`,
            customer.dob_anniversary || "",
            `"${customer.event_type || ""}"`,
            `"${(customer.address || "").replace(/"/g, '""')}"`,
            `"${customer.referred_by || ""}"`,
            `"${customer.branch || ""}"`,
            customer.status,
            customer.initial_bill_number || "",
            customer.loyalty_stamps,
            customer.loyalty_rewards_redeemed,
            formatDateIST(customer.created_at),
          ].join(",")
        ),
      ];

      const csvContent = csvRows.join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      // Generate filename with filters
      const filterParts = [];
      if (referralReportBranch) filterParts.push(`branch-${referralReportBranch.replace(/\s+/g, "-")}`);
      if (referralReportWaiter) filterParts.push(`waiter-${referralReportWaiter.replace(/\s+/g, "-")}`);
      if (referralReportMonth) filterParts.push(`month-${referralReportMonth}`);
      if (referralReportYear) filterParts.push(`year-${referralReportYear}`);

      const filename = `eatersstop-referrals${filterParts.length > 0 ? `-${filterParts.join("-")}` : ""}-${new Date().toISOString().split("T")[0]}.csv`;

      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err: unknown) {
      console.error("Download failed:", err);
      setError(err instanceof Error ? err.message : "Failed to download referral report.");
    } finally {
      setDownloadingReferralReport(false);
    }
  }

  // Use stats from API instead of calculating from current page
  const totalCustomers = stats?.total_customers ?? (pagination?.total ?? rows.length);
  const eligibleCount = stats?.eligible_count ?? 0;
  const usedCount = stats?.redeemed_count ?? 0;
  const loyaltyReadyCount = stats?.loyalty_ready_count ?? 0;
  const sections: Array<{
    id: AdminSection;
    label: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "dashboard",
      label: "Dashboard",
      description: "Stats, birthdays, and referrals",
      icon: <TrendingUp className="h-4 w-4" />,
    },
    {
      id: "branch-settings",
      label: "Branch & Waiter Settings",
      description: "Manage branch and waiter options",
      icon: <Store className="h-4 w-4" />,
    },
    {
      id: "reward-settings",
      label: "System Settings",
      description: "Configure reward percentages, stamp target, and financial year",
      icon: <Percent className="h-4 w-4" />,
    },
    {
      id: "filters-data",
      label: "Filters & Data",
      description: "Search, filter, and manage customers",
      icon: <Search className="h-4 w-4" />,
    },
    {
      id: "referral-reports",
      label: "Referral Reports",
      description: "Filter and download referrals by waiter and branch",
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "profile-settings",
      label: "Profile Settings",
      description: "Update admin email and password",
      icon: <Settings className="h-4 w-4" />,
    },
  ];
  const activeSectionMeta = sections.find((section) => section.id === activeSection) ?? sections[0];

  function addBranch() {
    const name = newBranchName.trim();
    if (!name) {
      setBranchWaiterError("Enter a branch name.");
      return;
    }

    const exists = branchWaiters.some((branch) => branch.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      setBranchWaiterError("That branch already exists.");
      return;
    }

    setBranchWaiters((current) => [...current, { name, waiters: [] }]);
    setNewBranchName("");
    setBranchWaiterError(null);
  }

  function removeBranch(branchName: string) {
    setBranchWaiters((current) => current.filter((branch) => branch.name !== branchName));
    setWaiterDrafts((current) => {
      const next = { ...current };
      delete next[branchName];
      return next;
    });
    setBranchWaiterError(null);
  }

  function addWaiter(branchName: string) {
    const draft = waiterDrafts[branchName]?.trim() ?? "";
    if (!draft) {
      setBranchWaiterError("Enter a waiter name.");
      return;
    }

    setBranchWaiters((current) =>
      current.map((branch) => {
        if (branch.name !== branchName) return branch;
        const exists = branch.waiters.some((waiter) => waiter.toLowerCase() === draft.toLowerCase());
        if (exists) {
          return branch;
        }
        return { ...branch, waiters: [...branch.waiters, draft] };
      })
    );
    setWaiterDrafts((current) => ({ ...current, [branchName]: "" }));
    setBranchWaiterError(null);
  }

  function removeWaiter(branchName: string, waiterName: string) {
    setBranchWaiters((current) =>
      current.map((branch) =>
        branch.name === branchName
          ? { ...branch, waiters: branch.waiters.filter((waiter) => waiter !== waiterName) }
          : branch
      )
    );
    setBranchWaiterError(null);
  }

  async function handleSaveBranchWaiters() {
    setSavingBranchWaiters(true);
    setBranchWaiterError(null);
    try {
      const saved = await saveBranchWaiters(branchWaiters);
      setBranchWaiters(saved);
    } catch (err: unknown) {
      setBranchWaiterError(
        err instanceof Error ? err.message : "Failed to save branch settings."
      );
    } finally {
      setSavingBranchWaiters(false);
    }
  }

  async function handleSaveProfile() {
    setProfileError(null);
    setProfileSuccess(null);

    if (!profileEmail.trim()) {
      setProfileError("Email is required.");
      return;
    }

    if (!currentPassword) {
      setProfileError("Enter your current password to save changes.");
      return;
    }

    if (newPassword && newPassword.length < 8) {
      setProfileError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setProfileError("New password and confirmation do not match.");
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await updateAdminProfile({
        email: profileEmail.trim(),
        current_password: currentPassword,
        new_password: newPassword || undefined,
      });
      setAdminProfile(updated);
      setProfileEmail(updated.email);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setProfileSuccess("Profile settings saved.");
    } catch (err: unknown) {
      setProfileError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSaveRewardSettings() {
    setRewardSettingsError(null);
    setRewardSettingsSuccess(null);

    if (rewardSettings.first_cycle_discount_percent < 1 || rewardSettings.first_cycle_discount_percent > 100) {
      setRewardSettingsError("First-cycle discount must be between 1 and 100.");
      return;
    }
    if (rewardSettings.loyalty_reward_percent < 1 || rewardSettings.loyalty_reward_percent > 100) {
      setRewardSettingsError("Loyalty reward must be between 1 and 100.");
      return;
    }
    if (rewardSettings.loyalty_stamps_required < 1 || rewardSettings.loyalty_stamps_required > 20) {
      setRewardSettingsError("Loyalty stamps target must be between 1 and 20.");
      return;
    }

    setSavingRewardSettings(true);
    try {
      const saved = await saveAdminRewardSettings(rewardSettings);
      setRewardSettings(saved);
      setRewardSettingsSuccess("Reward settings saved.");
    } catch (err: unknown) {
      setRewardSettingsError(err instanceof Error ? err.message : "Failed to save reward settings.");
    } finally {
      setSavingRewardSettings(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-cream pb-24 lg:pb-0">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-ink-900 px-3 py-1 text-xs font-bold text-white sm:inline">
              Admin
            </span>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 p-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden h-fit rounded-3xl border border-ink-100 bg-white p-3 shadow-card lg:sticky lg:top-24 lg:block">
          <div className="px-2 pb-3 pt-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-400">
              Admin Navigation
            </p>
            <p className="mt-2 text-sm text-ink-500">
              Switch between overview, branch setup, and customer records.
            </p>
          </div>
          <nav className="flex gap-2 overflow-x-auto lg:flex-col">
            {sections.map((section) => {
              const selected = section.id === activeSection;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    "flex min-w-[220px] items-start gap-3 rounded-2xl px-4 py-3 text-left transition lg:min-w-0",
                    selected
                      ? "bg-ink-900 text-white shadow-brand-sm"
                      : "bg-cream text-ink-700 hover:bg-ink-100"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                      selected ? "bg-white/15 text-white" : "bg-white text-brand-600"
                    )}
                  >
                    {section.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold">{section.label}</span>
                    <span className={cn("mt-1 block text-xs", selected ? "text-white/75" : "text-ink-500")}>
                      {section.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 space-y-6">
          <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-400">
              {activeSectionMeta.label}
            </p>
            <h1 className="mt-2 font-display text-3xl tracking-wide text-ink-900">
              {activeSectionMeta.label}
            </h1>
            <p className="mt-2 text-sm text-ink-500">{activeSectionMeta.description}</p>
          </div>

          {activeSection === "dashboard" && (
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                  icon={<Users className="h-5 w-5" />}
                  label="Total Customers"
                  value={totalCustomers}
                  tone="ink"
                  delay={0}
                />
                <StatCard
                  icon={<TicketCheck className="h-5 w-5" />}
                  label="Eligible"
                  value={eligibleCount}
                  tone="green"
                  delay={0.06}
                />
                <StatCard
                  icon={<Gift className="h-5 w-5" />}
                  label="Redeemed"
                  value={usedCount}
                  tone="red"
                  delay={0.12}
                />
                <StatCard
                  icon={<TrendingUp className="h-5 w-5" />}
                  label="Loyalty Ready"
                  value={loyaltyReadyCount}
                  sub={`${stats?.loyalty_stamps_required ?? rewardSettings.loyalty_stamps_required}-visit rewards`}
                  tone="gold"
                  delay={0.18}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <WidgetCard
                  title="Upcoming Birthdays & Anniversaries"
                  icon={<Cake className="h-4 w-4" />}
                  accent="gold"
                >
                  {birthdays &&
                  birthdays.today.length === 0 &&
                  birthdays.upcoming.length === 0 ? (
                    <p className="text-sm text-ink-400">
                      No upcoming events in the next 30 days.
                    </p>
                  ) : (
                    <div className="max-h-[500px] space-y-4 overflow-y-auto pr-2">
                      {birthdays?.today && birthdays.today.length > 0 && (
                        <div>
                          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gold-600">
                            Today
                          </p>
                          <div className="space-y-2">
                            {birthdays.today.map((c) => (
                              <div key={c.id} className="flex items-start gap-2 rounded-lg bg-gold-50 p-2">
                                <span className={cn("mt-0.5 inline-flex shrink-0 items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", c.event_type === "Anniversary" ? "bg-brand-100 text-brand-700" : "bg-gold-100 text-gold-700")}>
                                  {c.event_type === "Anniversary" ? "Anniv" : "Bday"}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs text-ink-400">#{c.id}</span>
                                    {c.name && <span className="truncate font-semibold text-ink-800">{c.name}</span>}
                                  </div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                    <span className="text-ink-600">{c.phone_number}</span>
                                    {c.instagram_id && (
                                      <span className="text-ink-400">@{c.instagram_id}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {birthdays?.upcoming && birthdays.upcoming.length > 0 && (
                        <div>
                          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-sky-600">
                            Next 30 Days
                          </p>
                          <div className="space-y-2">
                            {birthdays.upcoming.map((c) => (
                              <div key={c.id} className="flex items-start gap-2 rounded-lg bg-cream p-2">
                                <span className={cn("mt-0.5 inline-flex shrink-0 items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider", c.event_type === "Anniversary" ? "bg-brand-100 text-brand-700" : "bg-sky-100 text-sky-700")}>
                                  {c.event_type === "Anniversary" ? "Anniv" : "Bday"}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs text-ink-400">#{c.id}</span>
                                    {c.name && <span className="truncate font-semibold text-ink-800">{c.name}</span>}
                                  </div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                    <span className="text-ink-600">{c.phone_number}</span>
                                    {c.instagram_id && (
                                      <span className="text-ink-400">@{c.instagram_id}</span>
                                    )}
                                    <span className="ml-auto shrink-0 text-ink-400">
                                      {c.dob_anniversary} ({(c as unknown as Record<string, number>)["days_until"]}d)
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </WidgetCard>

                <WidgetCard
                  title="Top Referrals"
                  icon={<TrendingUp className="h-4 w-4" />}
                  accent="brand"
                >
                  <div className="mb-3 space-y-2">
                    <div className="flex gap-2">
                      <select
                        value={referralMonthFilter}
                        onChange={(e) => setReferralMonthFilter(e.target.value)}
                        className="flex-1 rounded-lg border border-ink-100 bg-white px-2 py-1.5 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                      >
                        {MONTHS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={referralYearFilter}
                        onChange={(e) => setReferralYearFilter(e.target.value)}
                        className="flex-1 rounded-lg border border-ink-100 bg-white px-2 py-1.5 text-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                      >
                        <option value="">All Years</option>
                        {YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={loadReferrals}
                      className="w-full"
                    >
                      <RotateCw className="h-3.5 w-3.5" /> Load Referrals
                    </Button>
                  </div>
                  {referrals.length === 0 ? (
                    <p className="text-sm text-ink-400">No referrals yet.</p>
                  ) : (
                    <ol className="max-h-[400px] space-y-2.5 overflow-y-auto pr-2">
                      {referrals.map((r, i) => (
                        <li key={`${r.referred_by}-${r.branch}`} className="flex items-center gap-3 text-sm">
                          <span
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold",
                              i === 0
                                ? "bg-gold-100 text-gold-700"
                                : i === 1
                                  ? "bg-ink-200 text-ink-600"
                                  : i === 2
                                    ? "bg-brand-100 text-brand-700"
                                    : "bg-ink-100 text-ink-500"
                            )}
                          >
                            {i + 1}
                          </span>
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate font-semibold text-ink-800">{r.referred_by}</span>
                            {r.branch && (
                              <span className="truncate text-[10px] font-bold uppercase tracking-wider text-ink-400">
                                {r.branch}
                              </span>
                            )}
                          </div>
                          <span className="ml-auto shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                            {r.referral_count} referred
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </WidgetCard>
              </div>
            </>
          )}

          {activeSection === "branch-settings" && (
            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                      <Store className="h-4 w-4" />
                    </span>
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-500">
                      Branch & Waiter Settings
                    </h2>
                  </div>
                  <p className="mt-2 text-sm text-ink-500">
                    Add branch names and waiter names for the customer form.
                  </p>
                </div>
                <div className="flex w-full gap-3 lg:max-w-md">
                  <input
                    type="text"
                    value={newBranchName}
                    onChange={(e) => setNewBranchName(e.target.value)}
                    placeholder="Add new branch"
                    className="h-11 flex-1 rounded-2xl border-2 border-ink-100 bg-white px-3.5 text-sm font-medium focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                  />
                  <Button variant="secondary" onClick={addBranch}>
                    <Plus className="h-4 w-4" /> Add Branch
                  </Button>
                </div>
              </div>

              {branchWaiterError && (
                <p className="mt-4 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700">
                  {branchWaiterError}
                </p>
              )}

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                {branchWaiters.map((branch) => (
                  <div key={branch.name} className="rounded-3xl border border-ink-100 bg-cream p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-ink-900">{branch.name}</h3>
                        <p className="text-xs text-ink-400">{branch.waiters.length} waiter names</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBranch(branch.name)}
                        className="rounded-full p-2 text-ink-400 transition hover:bg-white hover:text-brand-600"
                        aria-label={`Remove ${branch.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <input
                        type="text"
                        value={waiterDrafts[branch.name] ?? ""}
                        onChange={(e) =>
                          setWaiterDrafts((current) => ({
                            ...current,
                            [branch.name]: e.target.value,
                          }))
                        }
                        placeholder="Add waiter name"
                        className="h-10 flex-1 rounded-2xl border border-ink-100 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                      />
                      <Button variant="secondary" size="sm" onClick={() => addWaiter(branch.name)}>
                        <Plus className="h-4 w-4" /> Add
                      </Button>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {branch.waiters.length === 0 ? (
                        <span className="text-sm text-ink-400">No waiter names added yet.</span>
                      ) : (
                        branch.waiters.map((waiter) => (
                          <span
                            key={waiter}
                            className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-ink-700"
                          >
                            {waiter}
                            <button
                              type="button"
                              onClick={() => removeWaiter(branch.name, waiter)}
                              className="text-ink-400 transition hover:text-brand-600"
                              aria-label={`Remove ${waiter}`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex justify-end">
                <Button onClick={handleSaveBranchWaiters} loading={savingBranchWaiters}>
                  Save Branch Settings
                </Button>
              </div>
            </div>
          )}

          {activeSection === "reward-settings" && (
            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-100 text-gold-700">
                  <Percent className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-ink-900">Reward configuration</h2>
                  <p className="text-sm text-ink-500">
                    Control the customer-facing reward percentages and the number of visits required for each loyalty reward.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Input
                      label="First-cycle discount (%)"
                      name="first_cycle_discount_percent"
                      type="number"
                      min={1}
                      max={100}
                      value={String(rewardSettings.first_cycle_discount_percent)}
                      onChange={(e) =>
                        setRewardSettings((current) => ({
                          ...current,
                          first_cycle_discount_percent: Number(e.target.value || 0),
                        }))
                      }
                      leading={<Percent className="h-4 w-4" />}
                    />
                    <Input
                      label="Loyalty reward (%)"
                      name="loyalty_reward_percent"
                      type="number"
                      min={1}
                      max={100}
                      value={String(rewardSettings.loyalty_reward_percent)}
                      onChange={(e) =>
                        setRewardSettings((current) => ({
                          ...current,
                          loyalty_reward_percent: Number(e.target.value || 0),
                        }))
                      }
                      leading={<Percent className="h-4 w-4" />}
                    />
                  </div>

                  <Input
                    label="Loyalty stamps required"
                    name="loyalty_stamps_required"
                    type="number"
                    min={1}
                    max={20}
                    value={String(rewardSettings.loyalty_stamps_required)}
                    onChange={(e) =>
                      setRewardSettings((current) => ({
                        ...current,
                        loyalty_stamps_required: Number(e.target.value || 0),
                      }))
                    }
                    hint="Recommended default: 5 valid dine-in bills unlock 1 loyalty reward."
                  />

                  {rewardSettingsError && (
                    <p className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700">
                      {rewardSettingsError}
                    </p>
                  )}

                  {rewardSettingsSuccess && (
                    <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
                      {rewardSettingsSuccess}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <Button onClick={handleSaveRewardSettings} loading={savingRewardSettings}>
                      Save reward settings
                    </Button>
                  </div>
                </div>

                <div className="rounded-3xl border border-ink-100 bg-cream p-5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-400">
                    Current live values
                  </p>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-400">First-cycle reward</p>
                      <p className="mt-1 text-sm font-semibold text-ink-900">
                        {rewardSettings.first_cycle_discount_percent}% on the next visit
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Loyalty reward</p>
                      <p className="mt-1 text-sm font-semibold text-ink-900">
                        {rewardSettings.loyalty_reward_percent}% after {rewardSettings.loyalty_stamps_required} valid visits
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 text-sm text-ink-600">
                      These values are used in the customer-facing dashboard, success screens, and admin redemption guidance.
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Year Settings */}
              <div className="mt-8 border-t border-ink-100 pt-8">
                <div className="mb-4 flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                    <Cake className="h-4 w-4" />
                  </span>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-500">
                    Financial Year Settings
                  </h2>
                </div>
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                  <div className="space-y-4">
                    <p className="text-sm text-ink-500">
                      Set the starting month for the financial year. Bill numbers are verified for uniqueness within each financial year.
                    </p>
                    <div className="relative">
                      <select
                        value={financialYearStartMonth}
                        onChange={(e) => setFinancialYearStartMonth(Number(e.target.value))}
                        className="h-13 w-full rounded-2xl border-2 border-ink-100 bg-white px-3.5 text-base font-medium text-ink-900 transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                      >
                        {MONTHS.slice(1).map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {financialYearSuccess && (
                      <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
                        {financialYearSuccess}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <Button onClick={handleSaveFinancialYear} loading={savingFinancialYear}>
                        Save start month
                      </Button>
                    </div>
                  </div>
                  <div className="rounded-3xl border border-ink-100 bg-cream p-5">
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-400">
                      Why is this important?
                    </p>
                    <p className="mt-4 text-sm text-ink-600">
                      When a customer submits a bill, the system checks if the bill number has already been used <b>in the current financial year</b>. When a new financial year starts, bill numbers can restart from 1 without conflicting with previous years.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === "filters-data" && (
            <>
              <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-ink-100 bg-white p-3 shadow-card">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    type="search"
                    placeholder="Search name, phone, Instagram, referred by, branch, or ID…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-10 w-full rounded-xl border border-ink-100 bg-cream pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 rounded-xl border border-ink-100 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                >
                  <option value="">All statuses</option>
                  <option value="pending_otp">Pending OTP</option>
                  <option value="otp_verified">OTP Verified</option>
                  <option value="followed">Followed</option>
                  <option value="eligible">Eligible</option>
                  <option value="used">Used</option>
                </select>
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="h-10 rounded-xl border border-ink-100 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                >
                  <option value="">All branches</option>
                  {branchWaiters.map((branch) => (
                    <option key={branch.name} value={branch.name}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="h-10 rounded-xl border border-ink-100 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                >
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="h-10 rounded-xl border border-ink-100 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                >
                  <option value="">All Years</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
                  <RotateCw className={cn("h-4 w-4", loading && "animate-spin")} /> Refresh
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownloadCSV} disabled={downloading}>
                  <Download className="h-4 w-4" /> {downloading ? "Downloading..." : "Download CSV"}
                </Button>
              </div>

              {pagination && (
                <p className="text-sm text-ink-500">
                  Showing <span className="font-bold text-ink-800">{rows.length}</span> of{" "}
                  <span className="font-bold text-ink-800">{pagination.total}</span> customers
                </p>
              )}

              {loading ? (
                <div className="flex items-center justify-center rounded-3xl border border-ink-100 bg-white py-16 text-ink-400 shadow-card">
                  <RotateCw className="mr-2 h-4 w-4 animate-spin" /> Loading…
                </div>
              ) : error ? (
                <div className="rounded-3xl border border-brand-200 bg-brand-50 p-5 text-center text-sm font-medium text-brand-700">
                  {error}
                  <button
                    onClick={load}
                    className="ml-3 font-bold underline hover:text-brand-900"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <Table
                  columns={[
                    {
                      key: "id",
                      header: "ID",
                      render: (r) => <span className="font-mono text-xs">#{r.id}</span>,
                    },
                    {
                      key: "name",
                      header: "Name",
                      render: (r) => r.name ?? "—",
                    },
                    { key: "phone_number", header: "Phone" },
                    {
                      key: "instagram_id",
                      header: "Instagram",
                      render: (r) => r.instagram_id ?? "—",
                    },
                    {
                      key: "dob_anniversary",
                      header: "Event Date",
                      render: (r) => r.dob_anniversary ? `${r.dob_anniversary}${r.event_type ? ` (${r.event_type})` : ''}` : "—",
                    },
                    {
                      key: "referred_by",
                      header: "Referred By",
                      render: (r) => r.referred_by ?? "—",
                    },
                    {
                      key: "branch",
                      header: "Branch",
                      render: (r) => r.branch ?? "—",
                    },
                    {
                      key: "address",
                      header: "Address",
                      render: (r) => r.address ?? "—",
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (r) => <StatusBadge status={r.status} />,
                    },
                    {
                      key: "initial_bill_number",
                      header: "Initial Bill",
                      render: (r) => r.initial_bill_number ? `${r.initial_bill_number}${r.initial_bill_amount ? ` (₹${r.initial_bill_amount})` : ''}` : "—",
                    },
                    {
                      key: "discount_eligible",
                      header: "Eligible",
                      render: (r) => (r.discount_eligible ? "✅" : "—"),
                    },
                    {
                      key: "redemption_bill_number",
                      header: "Redemption #",
                      render: (r) => r.redemption_bill_number ?? "—",
                    },
                    {
                      key: "loyalty_stamps",
                      header: "Loyalty",
                      render: (r) =>
                        r.status === "used"
                          ? r.loyalty_reward_available
                            ? "Reward ready"
                            : `${r.loyalty_stamps}/${rewardSettings.loyalty_stamps_required}`
                          : "—",
                    },
                    {
                      key: "created_at",
                      header: "Created",
                      render: (r) => formatDateIST(r.created_at),
                    },
                    {
                      key: "_action",
                      header: "",
                      sortable: false,
                      render: (r) =>
                        r.status === "eligible" || (r.status === "used" && r.loyalty_reward_available) ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setRedeemRow(r);
                            }}
                            className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700 active:scale-95"
                          >
                            {r.status === "eligible" ? "Redeem" : "Redeem loyalty"}
                          </button>
                        ) : (
                          <span className="text-xs text-ink-400">—</span>
                        ),
                    },
                  ]}
                  rows={rows}
                  rowKey={(r) => String(r.id)}
                  onRowClick={(r) => setRedeemRow(r)}
                  empty="No customers found."
                />
              )}

              {pagination && pagination.total_pages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-bold text-ink-700 hover:bg-cream disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                    let pageNum: number;
                    if (pagination.total_pages <= 5) {
                      pageNum = i + 1;
                    } else if (page <= 3) {
                      pageNum = i + 1;
                    } else if (page >= pagination.total_pages - 2) {
                      pageNum = pagination.total_pages - 4 + i;
                    } else {
                      pageNum = page - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={cn(
                          "rounded-lg px-3.5 py-2 text-sm font-bold transition",
                          page === pageNum
                            ? "bg-brand-600 text-white shadow-brand-sm"
                            : "border border-ink-200 bg-white text-ink-700 hover:bg-cream"
                        )}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                    disabled={page === pagination.total_pages}
                    className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-bold text-ink-700 hover:bg-cream disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}

          {activeSection === "referral-reports" && (
            <>
              <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
                <h2 className="mb-4 text-xl font-bold text-ink-900">Referral Report Filters</h2>
                
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-700">Branch</label>
                    <select
                      value={referralReportBranch}
                      onChange={(e) => setReferralReportBranch(e.target.value)}
                      className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                    >
                      <option value="">All Branches</option>
                      {branchWaiters.map((branch) => (
                        <option key={branch.name} value={branch.name}>
                          {branch.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-700">Waiter</label>
                    <select
                      value={referralReportWaiter}
                      onChange={(e) => setReferralReportWaiter(e.target.value)}
                      className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                    >
                      <option value="">All Waiters</option>
                      {referralReportBranch
                        ? branchWaiters
                            .find((b) => b.name === referralReportBranch)
                            ?.waiters.map((waiter) => (
                              <option key={waiter} value={waiter}>
                                {waiter}
                              </option>
                            ))
                        : branchWaiters.flatMap((b) =>
                            b.waiters.map((waiter) => (
                              <option key={`${b.name}-${waiter}`} value={waiter}>
                                {waiter} ({b.name})
                              </option>
                            ))
                          )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-700">Month</label>
                    <select
                      value={referralReportMonth}
                      onChange={(e) => setReferralReportMonth(e.target.value)}
                      className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                    >
                      {MONTHS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-700">Year</label>
                    <select
                      value={referralReportYear}
                      onChange={(e) => setReferralReportYear(e.target.value)}
                      className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
                    >
                      <option value="">All Years</option>
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  {loadingReferralReport && (
                    <div className="flex items-center gap-2 text-sm text-ink-600">
                      <RotateCw className="h-4 w-4 animate-spin" />
                      <span>Loading data...</span>
                    </div>
                  )}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDownloadReferralReport}
                    disabled={downloadingReferralReport || loadingReferralReport}
                  >
                    {downloadingReferralReport ? (
                      <><RotateCw className="h-4 w-4 animate-spin" /> Downloading...</>
                    ) : (
                      <><Download className="h-4 w-4" /> Download CSV</>
                    )}
                  </Button>
                </div>
              </div>

              {referralReportData.length > 0 && referralReportPagination && (
                <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-ink-900">
                      Results ({referralReportPagination.total} total referrals)
                    </h2>
                    <p className="text-sm text-ink-500">
                      Page {referralReportPagination.page} of {referralReportPagination.total_pages}
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <Table
                      columns={[
                        {
                          key: "id",
                          header: "ID",
                          render: (r) => <span className="font-mono text-xs">#{r.id}</span>,
                        },
                        {
                          key: "name",
                          header: "Name",
                          render: (r) => r.name ?? "—",
                        },
                        { key: "phone_number", header: "Phone" },
                        {
                          key: "referred_by",
                          header: "Referred By",
                          render: (r) => r.referred_by ?? "—",
                        },
                        {
                          key: "branch",
                          header: "Branch",
                          render: (r) => r.branch ?? "—",
                        },
                        {
                          key: "status",
                          header: "Status",
                          render: (r) => (
                            <span
                              className={cn(
                                "inline-block rounded-full px-2 py-0.5 text-xs font-bold uppercase",
                                r.status === "eligible" && "bg-green-100 text-green-700",
                                r.status === "used" && "bg-red-100 text-red-700",
                                r.status === "otp_verified" && "bg-blue-100 text-blue-700",
                                r.status === "followed" && "bg-purple-100 text-purple-700",
                                r.status === "pending_otp" && "bg-gold-100 text-gold-700"
                              )}
                            >
                              {r.status}
                            </span>
                          ),
                        },
                        {
                          key: "created_at",
                          header: "Created",
                          render: (r) => formatDateIST(r.created_at),
                        },
                      ]}
                      rows={referralReportData}
                      rowKey={(r) => String(r.id)}
                    />
                  </div>

                  {/* Pagination Controls */}
                  {referralReportPagination.total_pages > 1 && (
                    <div className="mt-4 flex items-center justify-center gap-2">
                      <button
                        onClick={() => setReferralReportPage((p) => Math.max(1, p - 1))}
                        disabled={referralReportPage === 1}
                        className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-bold text-ink-700 hover:bg-cream disabled:opacity-40"
                      >
                        Prev
                      </button>
                      {Array.from({ length: Math.min(5, referralReportPagination.total_pages) }, (_, i) => {
                        let pageNum;
                        if (referralReportPagination.total_pages <= 5) {
                          pageNum = i + 1;
                        } else if (referralReportPage <= 3) {
                          pageNum = i + 1;
                        } else if (referralReportPage >= referralReportPagination.total_pages - 2) {
                          pageNum = referralReportPagination.total_pages - 4 + i;
                        } else {
                          pageNum = referralReportPage - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setReferralReportPage(pageNum)}
                            className={cn(
                              "rounded-lg px-3.5 py-2 text-sm font-bold transition",
                              referralReportPage === pageNum
                                ? "bg-brand-600 text-white shadow-brand-sm"
                                : "border border-ink-200 bg-white text-ink-700 hover:bg-cream"
                            )}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setReferralReportPage((p) => Math.min(referralReportPagination.total_pages, p + 1))}
                        disabled={referralReportPage === referralReportPagination.total_pages}
                        className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-bold text-ink-700 hover:bg-cream disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeSection === "profile-settings" && (
            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
                  <Settings className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-ink-900">Admin profile settings</h2>
                  <p className="text-sm text-ink-500">
                    Update your login email and password. Current password is required for all changes.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                <div className="space-y-4">
                  <Input
                    label="Login email"
                    name="admin_email"
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    leading={<Mail className="h-4 w-4" />}
                  />
                  <Input
                    label="Current password"
                    name="current_password"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    leading={<Lock className="h-4 w-4" />}
                    hint="Required to confirm email or password updates."
                  />
                  <div className="grid gap-4 md:grid-cols-2">
                    <Input
                      label="New password"
                      name="new_password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      leading={<Lock className="h-4 w-4" />}
                      hint="Leave blank to keep the current password."
                    />
                    <Input
                      label="Confirm new password"
                      name="confirm_new_password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      leading={<Lock className="h-4 w-4" />}
                    />
                  </div>

                  {profileError && (
                    <p className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700">
                      {profileError}
                    </p>
                  )}

                  {profileSuccess && (
                    <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
                      {profileSuccess}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <Button onClick={handleSaveProfile} loading={savingProfile}>
                      Save profile settings
                    </Button>
                  </div>
                </div>

                <div className="rounded-3xl border border-ink-100 bg-cream p-5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-ink-400">
                    Account summary
                  </p>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Admin email</p>
                      <p className="mt-1 text-sm font-semibold text-ink-900">
                        {adminProfile?.email || profileEmail || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-400">Created</p>
                      <p className="mt-1 text-sm font-semibold text-ink-900">
                        {adminProfile?.created_at
                          ? new Intl.DateTimeFormat("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(adminProfile.created_at))
                          : "-"}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 text-sm text-ink-600">
                      Changing the email updates the next admin login identifier. Changing the password signs in with the same account and token as usual.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-100 bg-white/95 px-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-1.5 shadow-[0_-12px_30px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden">
        <div className="mx-auto grid grid-cols-6 gap-1">
          {sections.map((section) => {
            const selected = section.id === activeSection;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                aria-label={section.label}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-center transition",
                  selected ? "text-brand-600" : "text-ink-400"
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl transition",
                    selected
                      ? "bg-brand-600 text-white shadow-brand-sm"
                      : "bg-cream text-ink-500"
                  )}
                >
                  {section.icon}
                </span>
                <span className={cn("text-[9px] font-bold leading-tight", selected && "text-ink-900")}>
                  {section.label === "Branch & Waiter Settings"
                    ? "Branches"
                    : section.label === "System Settings"
                      ? "System"
                    : section.label === "Filters & Data"
                      ? "Data"
                      : section.label === "Referral Reports"
                        ? "Referral"
                      : section.label === "Profile Settings"
                        ? "Profile"
                      : section.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ── Redeem modal ────────────────────────────────────────── */}
      <AnimatePresence>
        {redeemRow && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRedeemRow(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              variants={popIn}
              initial="initial"
              animate="animate"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between bg-brand-gradient p-5 text-white">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-white/80">
                    {redeemRow.status === "eligible" ? "Record Visit #2" : "Redeem Loyalty Reward"}
                  </p>
                  <h2 className="font-display text-2xl tracking-wide">
                    {redeemRow.status === "eligible" ? "Redeem Discount" : "Redeem 5-Visit Reward"}
                  </h2>
                </div>
                <button
                  onClick={() => setRedeemRow(null)}
                  className="rounded-full p-1 text-white/80 hover:bg-white/20 hover:text-white"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5">
                <p className="text-sm text-ink-600">
                  {redeemRow.status === "eligible"
                    ? `Enter the bill number from the customer's second visit to redeem their ${rewardSettings.first_cycle_discount_percent}% discount.`
                    : `Enter the bill number from the visit where the ${rewardSettings.loyalty_stamps_required}-stamp loyalty reward is being redeemed.`}
                </p>

                <div className="mt-4 space-y-2 rounded-2xl bg-cream p-3 text-xs">
                  {redeemRow.name && <Row label="Name" value={redeemRow.name} />}
                  {redeemRow.branch && <Row label="Branch" value={redeemRow.branch} />}
                  {redeemRow.initial_bill_number && (
                    <Row label="Visit #1 bill" value={redeemRow.initial_bill_number} mono />
                  )}
                  {redeemRow.status === "used" && (
                    <>
                      <Row label="Loyalty stamps" value={`${redeemRow.loyalty_stamps}/${rewardSettings.loyalty_stamps_required}`} />
                      <Row
                        label="Loyalty rewards redeemed"
                        value={String(redeemRow.loyalty_rewards_redeemed ?? 0)}
                      />
                    </>
                  )}
                  {redeemRow.dob_anniversary && (
                    <Row label={redeemRow.event_type || "Event Date"} value={redeemRow.dob_anniversary} />
                  )}
                  {redeemRow.referred_by && (
                    <Row label="Referred by" value={redeemRow.referred_by} />
                  )}
                </div>

                <input
                  className="mt-4 h-13 w-full rounded-2xl border-2 border-ink-100 bg-white px-3.5 text-base font-medium focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                  placeholder="Redemption bill number (e.g. ES-2045)"
                  value={bill}
                  onChange={(e) => setBill(e.target.value)}
                  autoFocus
                />

                {error && <p className="mt-2 text-sm font-medium text-brand-600">{error}</p>}

                <div className="mt-6 flex gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => setRedeemRow(null)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleRedeem}
                    loading={saving}
                    disabled={bill.trim().length < 1}
                    className="flex-1"
                  >
                    Confirm
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-ink-500">{label}</span>
      <span className={cn("font-semibold text-ink-800", mono && "font-mono")}>{value}</span>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  tone,
  delay,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  sub?: string;
  tone: "ink" | "green" | "red" | "gold";
  delay: number;
}) {
  const tones = {
    ink: "bg-ink-900 text-white",
    green: "bg-emerald-500 text-white",
    red: "bg-brand-600 text-white",
    gold: "bg-gold-500 text-ink-900",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: "spring", stiffness: 260, damping: 22 }}
      className="overflow-hidden rounded-3xl border border-ink-100 bg-white p-4 shadow-card"
    >
      <div className="flex items-center justify-between">
        <span className={cn("flex h-10 w-10 items-center justify-center rounded-2xl", tones[tone])}>
          {icon}
        </span>
      </div>
      <p className="mt-3 font-display text-3xl leading-none tracking-wide text-ink-900">
        {value}
      </p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ink-400">
        {sub ?? label}
      </p>
    </motion.div>
  );
}

function WidgetCard({
  title,
  icon,
  accent,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  accent: "gold" | "brand";
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card">
      <div className="mb-4 flex items-center gap-2">
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-xl",
            accent === "gold" ? "bg-gold-100 text-gold-700" : "bg-brand-100 text-brand-600"
          )}
        >
          {icon}
        </span>
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-500">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

function StatusBadge({ status }: { status: CustomerStatus }) {
  const tones: Record<CustomerStatus, string> = {
    pending_otp: "bg-amber-100 text-amber-800",
    otp_verified: "bg-sky-100 text-sky-800",
    followed: "bg-sky-100 text-sky-800",
    eligible: "bg-emerald-100 text-emerald-800",
    used: "bg-brand-100 text-brand-700",
  };
  const labels: Record<CustomerStatus, string> = {
    pending_otp: "Pending OTP",
    otp_verified: "OTP Verified",
    followed: "Followed",
    eligible: "Eligible",
    used: "Used",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        tones[status]
      )}
    >
      {labels[status]}
    </span>
  );
}
