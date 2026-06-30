// ============================================================================
// OTP provider abstraction.
//
// Today: "mock" provider — generates a 6-digit code, returns it so the UI can
// show it in a dev banner + log it to the console. Swap to a real provider by
// adding a branch here (see the TODO at the bottom) and setting
// VITE_OTP_PROVIDER in .env.
//
// IMPORTANT: a real provider must be invoked from your PHP backend,
// NOT from the browser (it would leak your API secrets).
// The mock is fine in the browser because no secret is involved.
// ============================================================================

const PROVIDER = (import.meta.env.VITE_OTP_PROVIDER as string) || "mock";

const OTP_TTL_MINUTES = 5;
const OTP_LENGTH = 6;

export interface OtpResult {
  /** The code to verify against. Store it hashed in the DB. */
  code: string;
  /** Expiry as an ISO string. */
  expiresAt: string;
  /**
   * In mock/dev mode the real code is safe to display. In production this is
   * always null — the code only goes out through the provider.
   */
  devPreview: string | null;
  /** Human label for which channel was used, e.g. "WhatsApp (mock)". */
  channel: string;
}

function randomCode(len: number): string {
  let code = "";
  for (let i = 0; i < len; i++) code += Math.floor(Math.random() * 10).toString();
  return code;
}

/**
 * Generate + "send" an OTP. Returns the code so the caller can store its hash.
 */
export async function sendOtp(phoneNumber: string): Promise<OtpResult> {
  const code = randomCode(OTP_LENGTH);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60_000).toISOString();

  switch (PROVIDER) {
    case "mock":
    default: {
      const preview = code; // safe to show in dev
      // eslint-disable-next-line no-console
      console.info(
        `%c[MOCK OTP] → ${phoneNumber} : ${code}`,
        "color:#ea580c;font-weight:bold"
      );
      return {
        code,
        expiresAt,
        devPreview: preview,
        channel: "Dev preview",
      };
    }

    // ---------------------------------------------------------------------
    // TODO: real providers go here. They MUST run server-side (Edge Function)
    // because they need your account SID + auth token.
    //
    // case "twilio":  → POST to /functions/send-otp, which calls Twilio
    // case "msg91":   → POST to /functions/send-otp, which calls MSG91
    // ---------------------------------------------------------------------
  }
}

/**
 * Constant-time-ish code comparison. For mock/dev the DB stores the plaintext
 * code (it's short-lived + random). With a real provider, store a hash and
 * compare hashes here.
 */
export function verifyOtp(stored: string | null, input: string): boolean {
  if (!stored) return false;
  if (stored.length !== input.length) return false;
  let diff = 0;
  for (let i = 0; i < stored.length; i++) {
    diff |= stored.charCodeAt(i) ^ input.charCodeAt(i);
  }
  return diff === 0;
}

export function isExpired(expiresAtIso: string | null): boolean {
  if (!expiresAtIso) return true;
  return new Date(expiresAtIso).getTime() < Date.now();
}

export const OTP_TTL = OTP_TTL_MINUTES;
