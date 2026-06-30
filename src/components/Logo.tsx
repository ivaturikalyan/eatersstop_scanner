import { cn } from "@/lib/utils";
import brandLogo from "../../logo/Eaters_Stop.png";

export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src={brandLogo}
      alt="Eaters Stop"
      className={cn("h-10 w-auto object-contain", className)}
    />
  );
}

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  tone?: "dark" | "light";
  showText?: boolean;
}) {
  return (
    <div className={cn("flex items-center", className)}>
      <img
        src={brandLogo}
        alt="Eaters Stop"
        className={cn(showText ? "h-12" : "h-10", "w-auto object-contain")}
      />
    </div>
  );
}
