"use client";

import { useId } from "react";
import { cn } from "./ui";

export function OrbitMark({
  size = 32,
  className,
  variant = "color",
}: {
  size?: number;
  className?: string;
  variant?: "color" | "white" | "navy";
}) {
  const rawId = useId().replace(/:/g, "");
  const planet =
    variant === "white"
      ? ["#FFFFFF", "#DCE7FF"]
      : variant === "navy"
        ? ["#16295A", "#0A1531"]
        : ["#5C8BFF", "#2B5FE0"];
  const ring = variant === "white" ? "rgba(255,255,255,0.85)" : variant === "navy" ? "#3B6DF6" : "#7B61FF";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`planet-${rawId}`} x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor={planet[0]} />
          <stop offset="1" stopColor={planet[1]} />
        </linearGradient>
        <linearGradient id={`ring-${rawId}`} x1="2" y1="24" x2="46" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor={ring} stopOpacity="0.25" />
          <stop offset="0.5" stopColor={ring} />
          <stop offset="1" stopColor={ring} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="12.5" fill={`url(#planet-${rawId})`} />
      <path
        d="M24 11.5c6.9 0 12.5 5.6 12.5 12.5S30.9 36.5 24 36.5"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="19.5" cy="20" r="3.4" fill="rgba(255,255,255,0.24)" />
      <ellipse
        cx="24"
        cy="24"
        rx="21"
        ry="7.2"
        transform="rotate(-24 24 24)"
        stroke={`url(#ring-${rawId})`}
        strokeWidth="1.9"
      />
      <circle cx="41.5" cy="15.5" r="1.7" fill={ring} />
    </svg>
  );
}

export function OrbitLogo({
  size = 32,
  showWordmark = true,
  tone = "navy",
  tagline,
  className,
}: {
  size?: number;
  showWordmark?: boolean;
  tone?: "navy" | "white";
  tagline?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-[12px]",
          tone === "white"
            ? "bg-white/10 ring-1 ring-white/15"
            : "bg-gradient-to-br from-white to-brand-50 ring-1 ring-line",
        )}
        style={{ width: size + 12, height: size + 12 }}
      >
        <OrbitMark size={size} variant={tone === "white" ? "white" : "color"} />
      </span>
      {showWordmark ? (
        <span className="min-w-0">
          <span
            className={cn(
              "block text-[17px] font-semibold leading-none tracking-[0.22em]",
              tone === "white" ? "text-white" : "text-navy-900",
            )}
          >
            ORBIT
          </span>
          {tagline ? (
            <span
              className={cn(
                "mt-1 block truncate text-[9.5px] tracking-[0.04em]",
                tone === "white" ? "text-white/55" : "text-muted",
              )}
            >
              {tagline}
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

export function WindowControls({ tone = "light" }: { tone?: "light" | "dark" }) {
  const line = tone === "dark" ? "bg-white/45" : "bg-ink/35";
  return (
    <div className="flex items-center gap-1">
      <span className="grid h-8 w-9 place-items-center rounded-md transition hover:bg-black/5">
        <span className={cn("h-px w-2.5", line)} />
      </span>
      <span className="grid h-8 w-9 place-items-center rounded-md transition hover:bg-black/5">
        <span className={cn("size-2.5 rounded-[2px] border", tone === "dark" ? "border-white/45" : "border-ink/35")} />
      </span>
      <span className="grid h-8 w-9 place-items-center rounded-md transition hover:bg-rose-500 hover:text-white">
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.2" className={tone === "dark" ? "text-white/45" : "text-ink/45"} />
        </svg>
      </span>
    </div>
  );
}
