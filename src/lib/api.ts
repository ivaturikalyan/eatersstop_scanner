// ============================================================================
// API client — talks to the PHP backend. Token-based auth (no sessions).
// ============================================================================

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'eatersstop_admin_token';

// ── Social URLs ──────────────────────────────────────────────────────────────

export const INSTAGRAM_URL =
  (import.meta.env.VITE_INSTAGRAM_URL as string) || "https://instagram.com";
export const FACEBOOK_URL =
  (import.meta.env.VITE_FACEBOOK_URL as string) || "https://facebook.com";

// ── Types ───────────────────────────────────────────────────────────────────

export type CustomerStatus =
  | "pending_otp"
  | "otp_verified"
  | "followed"
  | "eligible"
  | "used";

export interface Customer {
  id: number;
  name: string | null;
  phone_number: string;
  instagram_id: string | null;
  dob_anniversary: string | null;
  event_type: string | null;
  address: string | null;
  referred_by: string | null;
  branch: string | null;
  otp_verified: boolean;
  followed_instagram: boolean;
  followed_facebook: boolean;
  initial_bill_number: string | null;
  initial_bill_amount: string | null;
  discount_eligible: boolean;
  redemption_bill_number: string | null;
  discount_used: boolean;
  loyalty_stamps: number;
  loyalty_reward_available: boolean;
  loyalty_rewards_redeemed: number;
  loyalty_last_bill_number: string | null;
  loyalty_last_bill_at: string | null;
  loyalty_last_reward_bill_number: string | null;
  loyalty_last_reward_at: string | null;
  approved_at: string | null;
  approved_by: number | null;
  created_at: string;
  updated_at: string;
  status: CustomerStatus;
}

export interface BranchWaiterOption {
  name: string;
  waiters: string[];
}

export interface RewardSettings {
  first_cycle_discount_percent: number;
  loyalty_reward_percent: number;
  loyalty_stamps_required: number;
}

// ── Token helpers ───────────────────────────────────────────────────────────

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ── Fetch helper ────────────────────────────────────────────────────────────

async function api<T = unknown>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  console.log("API: Making request to:", url);
  console.log("API: Request options:", { method: options?.method, hasBody: !!options?.body });

  const res = await fetch(url, {
    headers,
    ...options,
  }).catch((fetchError) => {
    console.error("API: Network error:", fetchError);
    throw new Error(
      "Network error — please check your connection and try again."
    );
  });

  console.log("API: Response status:", res.status, res.statusText);

  const text = await res.text();
  console.log("API: Response body:", text.substring(0, 200));
  
  let json: Record<string, unknown>;
  try {
    json = JSON.parse(text);
  } catch (parseError) {
    console.error("API: JSON parse error:", parseError);
    throw new Error(
      "Server returned an invalid response. Please try again later."
    );
  }

  console.log("API: Parsed JSON:", json);

  if (!json.ok) {
    const errorMsg = (json.error as string) || "API error";
    console.error("API: Error from server:", errorMsg);
    throw new Error(errorMsg);
  }
  return json.data as T;
}

// ── Auth ────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string) {
  console.log("API: Calling login with:", { email, passwordLength: password.length });
  console.log("API: Sending to:", `${API_BASE}/auth/login`);
  
  try {
    const data = await api<{ token: string; id: number; email: string }>(
      "/auth/login",
      { 
        method: "POST", 
        body: JSON.stringify({ email, password }) 
      }
    );
    console.log("API: Login response received:", data);
    setToken(data.token);
    console.log("API: Token saved to localStorage");
    return data;
  } catch (error) {
    console.error("API: Login error:", error);
    throw error;
  }
}

export async function logout() {
  try {
    await api("/auth/logout", { method: "POST" });
  } finally {
    clearToken();
  }
}

export async function checkAuth() {
  return api<{ authenticated: boolean; id?: number; email?: string }>(
    "/auth/check"
  );
}

export interface AdminProfile {
  id: number;
  email: string;
  created_at: string;
}

export async function getAdminProfile() {
  return api<AdminProfile>("/auth/profile");
}

export async function updateAdminProfile(payload: {
  email: string;
  current_password: string;
  new_password?: string;
}) {
  return api<AdminProfile>("/auth/profile", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ── Setup ───────────────────────────────────────────────────────────────────

export async function checkSetup() {
  return api<{ complete: boolean }>("/setup/check");
}

export async function createAdmin(email: string, password: string) {
  return api("/setup/create", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

// ── Customer flow ───────────────────────────────────────────────────────────

export async function createCustomer(
  name: string,
  phoneNumber: string,
  instagramId: string,
  dobAnniversary?: string,
  eventType?: string,
  address?: string,
  referredBy?: string,
  branch?: string
) {
  return api<{ id: number; dev_otp: string | null }>("/customers/create", {
    method: "POST",
    body: JSON.stringify({
      name: name || null,
      phone_number: phoneNumber,
      instagram_id: instagramId,
      dob_anniversary: dobAnniversary || null,
      event_type: eventType || null,
      address: address || null,
      referred_by: referredBy || null,
      branch: branch || null,
    }),
  });
}

export async function requestCustomerOtp(phoneNumber: string) {
  return api<{ id: number; dev_otp: string | null }>("/customers/request-otp", {
    method: "POST",
    body: JSON.stringify({ phone_number: phoneNumber }),
  });
}

export async function getCustomerOptions() {
  return api<{ branches: BranchWaiterOption[] }>("/customers/options");
}

export async function getRewardSettings() {
  return api<RewardSettings>("/customers/reward-settings");
}

export async function verifyOtp(id: number, otp: string) {
  return api<{ status: string }>("/customers/verify-otp", {
    method: "POST",
    body: JSON.stringify({ id, otp }),
  });
}

export async function followPages(id: number) {
  return api<{ status: string }>("/customers/follow", {
    method: "POST",
    body: JSON.stringify({ id }),
  });
}

export async function submitBill(id: number, billNumber: string, billAmount?: string) {
  return api<{
    status: CustomerStatus;
    loyalty_stamps: number;
    loyalty_reward_available: boolean;
    reward_unlocked: boolean;
  }>("/customers/bill", {
    method: "POST",
    body: JSON.stringify({ id, bill_number: billNumber, bill_amount: billAmount || null }),
  });
}

export async function getCustomerStatus(id: number) {
  return api<Customer>(`/customers/status?id=${id}`);
}

// ── Admin ───────────────────────────────────────────────────────────────────

export interface PaginationInfo {
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface ListCustomersResponse {
  data: Customer[];
  pagination: PaginationInfo;
}

export async function listCustomers(
  search?: string,
  status?: string,
  branch?: string,
  month?: string,
  year?: string,
  page?: number,
  perPage?: number
) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  if (branch) params.set("branch", branch);
  if (month) params.set("month", month);
  if (year) params.set("year", year);
  if (page) params.set("page", String(page));
  if (perPage) params.set("per_page", String(perPage));
  return api<ListCustomersResponse>(`/admin/customers?${params}`);
}

export async function exportAllCustomers(
  search?: string,
  status?: string,
  branch?: string,
  month?: string,
  year?: string
) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status) params.set("status", status);
  if (branch) params.set("branch", branch);
  if (month) params.set("month", month);
  if (year) params.set("year", year);
  return api<Customer[]>(`/admin/export-csv?${params}`);
}

export async function redeemCustomer(id: number, redemptionBillNumber: string) {
  return api("/admin/redeem", {
    method: "POST",
    body: JSON.stringify({ id, redemption_bill_number: redemptionBillNumber }),
  });
}

// ── Admin — Birthdays & Referrals ──────────────────────────────────────────

export interface BirthdayResponse {
  today: Customer[];
  upcoming: Customer[];
}

export interface ReferralEntry {
  referred_by: string;
  branch: string | null;
  referral_count: number;
}

export async function getBirthdays() {
  return api<BirthdayResponse>("/admin/birthdays");
}

export async function getTopReferrals(month?: string, year?: string) {
  const params = new URLSearchParams();
  if (month) params.set("month", month);
  if (year) params.set("year", year);
  // Add cache buster to prevent browser caching
  params.set("_t", Date.now().toString());
  const query = params.toString();
  return api<ReferralEntry[]>(`/admin/top-referrals${query ? `?${query}` : ""}`);
}

export async function getReferralReports(branch?: string, waiter?: string, month?: string, year?: string, page?: number, perPage?: number) {
  const params = new URLSearchParams();
  if (branch) params.set("branch", branch);
  if (waiter) params.set("waiter", waiter);
  if (month) params.set("month", month);
  if (year) params.set("year", year);
  if (page) params.set("page", String(page));
  if (perPage) params.set("per_page", String(perPage));
  // Add cache buster
  params.set("_t", Date.now().toString());
  const query = params.toString();
  return api<ListCustomersResponse>(`/admin/referral-reports${query ? `?${query}` : ""}`);
}

export async function exportReferralReports(branch?: string, waiter?: string, month?: string, year?: string) {
  const params = new URLSearchParams();
  if (branch) params.set("branch", branch);
  if (waiter) params.set("waiter", waiter);
  if (month) params.set("month", month);
  if (year) params.set("year", year);
  // No pagination - get all for export
  params.set("per_page", "999999");
  params.set("_t", Date.now().toString());
  const query = params.toString();
  const response = await api<ListCustomersResponse>(`/admin/referral-reports${query ? `?${query}` : ""}`);
  return response.data; // Return just the data array
}

export async function getBranchWaiters() {
  return api<BranchWaiterOption[]>("/admin/branch-waiters");
}

export async function saveBranchWaiters(branches: BranchWaiterOption[]) {
  return api<BranchWaiterOption[]>("/admin/branch-waiters", {
    method: "POST",
    body: JSON.stringify({ branches }),
  });
}

export async function getFinancialYearSetting() {
  return api<{ financial_year_start_month: number }>("/admin/financial-year-setting");
}

export async function updateFinancialYearSetting(month: number) {
  return api<{ financial_year_start_month: number }>("/admin/financial-year-setting", {
    method: "POST",
    body: JSON.stringify({ financial_year_start_month: month }),
  });
}

export async function getAdminRewardSettings() {
  return api<RewardSettings>("/admin/reward-settings");
}

export async function saveAdminRewardSettings(settings: RewardSettings) {
  return api<RewardSettings>("/admin/reward-settings", {
    method: "POST",
    body: JSON.stringify(settings),
  });
}

export interface DashboardStats {
  total_customers: number;
  eligible_count: number;
  redeemed_count: number;
  loyalty_ready_count: number;
  loyalty_stamps_required: number;
}

export async function getDashboardStats() {
  return api<DashboardStats>("/admin/stats");
}
