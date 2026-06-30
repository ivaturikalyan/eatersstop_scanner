import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label?: string;
  error?: string;
  hint?: string;
  leading?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leading, className = "", id, ...rest }, ref) => {
    const inputId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-semibold text-ink-700"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            "flex items-center rounded-2xl border-2 bg-white transition focus-within:ring-4 focus-within:ring-brand-500/15",
            error
              ? "border-brand-500"
              : "border-ink-100 focus-within:border-brand-500"
          )}
        >
          {leading && (
            <span className="flex items-center pl-3.5 text-ink-400 select-none">{leading}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "h-13 w-full bg-transparent px-3.5 text-base font-medium text-ink-900 placeholder:font-normal placeholder:text-ink-300 focus:outline-none",
              className
            )}
            {...rest}
          />
        </div>
        {error ? (
          <p className="mt-1.5 text-sm font-medium text-brand-600">{error}</p>
        ) : hint ? (
          <p className="mt-1.5 text-sm text-ink-400">{hint}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";
