import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "amber" | "green" | "blue" | "red" | "gold";

const tones: Record<Tone, string> = {
  neutral: "bg-ink-100 text-ink-700",
  amber: "bg-amber-100 text-amber-800",
  green: "bg-emerald-100 text-emerald-800",
  blue: "bg-sky-100 text-sky-800",
  red: "bg-brand-100 text-brand-700",
  gold: "bg-gold-100 text-gold-800",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): Tone {
  switch (status) {
    case "used":
      return "red";
    case "eligible":
      return "green";
    case "followed":
    case "otp_verified":
      return "blue";
    case "pending_otp":
    default:
      return "amber";
  }
}
