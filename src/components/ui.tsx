"use client";

import { useEffect, useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "dark" | "soft";
type ButtonSize = "sm" | "md" | "lg";

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60 focus-visible:ring-offset-2";
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-[0_8px_18px_-8px_rgba(43,95,224,0.85)] hover:brightness-105 active:scale-[0.985]",
    secondary:
      "bg-white text-ink border border-line hover:border-brand-200 hover:bg-brand-50/60 shadow-[0_1px_2px_rgba(13,24,48,0.04)]",
    ghost: "text-ink-soft hover:bg-line-soft hover:text-ink",
    dark: "bg-navy-900 text-white hover:bg-navy-800",
    soft: "bg-brand-50 text-brand-600 hover:bg-brand-100",
  };
  const sizes: Record<ButtonSize, string> = {
    sm: "h-8 px-3 text-[12.5px]",
    md: "h-10 px-4 text-[13.5px]",
    lg: "h-12 px-6 text-sm",
  };
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </button>
  );
}

export function IconButton({
  className,
  children,
  label,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 place-items-center rounded-xl border border-line bg-white text-ink-soft transition hover:border-brand-200 hover:text-brand-600 hover:shadow-[0_4px_12px_-6px_rgba(43,95,224,0.5)]",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Card({
  className,
  children,
  as: Tag = "section",
}: {
  className?: string;
  children: ReactNode;
  as?: "section" | "div" | "article";
}) {
  return <Tag className={cn("card", className)}>{children}</Tag>;
}

export function SectionTitle({
  title,
  subtitle,
  action,
  icon,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        {icon ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-brand-50 text-brand-600">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="truncate text-[14px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
          {subtitle ? <p className="mt-0.5 truncate text-[11.5px] text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "blue" | "violet" | "mint" | "amber" | "rose" | "dark";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-canvas text-muted border-line",
    blue: "bg-brand-50 text-brand-600 border-brand-100",
    violet: "bg-violet-50 text-violet-600 border-violet-100",
    mint: "bg-mint-50 text-mint-500 border-mint-500/20",
    amber: "bg-amber-50 text-amber-500 border-amber-500/20",
    rose: "bg-rose-50 text-rose-500 border-rose-500/20",
    dark: "bg-white/10 text-white border-white/15",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Progress({
  value,
  tone = "blue",
  className,
  height = "h-1.5",
}: {
  value: number;
  tone?: "blue" | "violet" | "mint" | "amber" | "white";
  className?: string;
  height?: string;
}) {
  const tones: Record<string, string> = {
    blue: "bg-gradient-to-r from-brand-500 to-brand-400",
    violet: "bg-gradient-to-r from-violet-600 to-violet-400",
    mint: "bg-gradient-to-r from-mint-500 to-emerald-400",
    amber: "bg-gradient-to-r from-amber-500 to-orange-400",
    white: "bg-white/85",
  };
  return (
    <div className={cn("w-full overflow-hidden rounded-full bg-line-soft", height, className)}>
      <div
        className={cn("h-full rounded-full transition-all duration-500", tones[tone])}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Avatar({
  name,
  size = 38,
  className,
  status,
}: {
  name: string;
  size?: number;
  className?: string;
  status?: boolean;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      <span
        className="grid size-full place-items-center rounded-full bg-gradient-to-br from-navy-800 via-navy-700 to-brand-600 text-white ring-2 ring-white"
        style={{ fontSize: size * 0.33, fontWeight: 600, letterSpacing: "0.02em" }}
      >
        {initials || "OR"}
      </span>
      {status ? (
        <span className="absolute -bottom-0.5 -end-0.5 size-2.5 rounded-full border-2 border-white bg-mint-500" />
      ) : null}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
        checked ? "bg-brand-500" : "bg-slate-200",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all duration-200",
          checked ? "start-[22px]" : "start-0.5",
        )}
      />
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  className,
}: {
  icon?: ReactNode;
  title: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 px-4 py-8 text-center", className)}>
      {icon ? <div className="grid size-10 place-items-center rounded-2xl bg-canvas text-faint">{icon}</div> : null}
      <p className="text-[12.5px] text-muted">{title}</p>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  variant = "fixed",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: "fixed" | "absolute" | "frame";
}) {
  const [frame, setFrame] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (open) setFrame(document.getElementById("orbit-frame"));
  }, [open]);

  if (!open) return null;

  const overlay = (
    <div
      className={cn(
        "z-50 grid place-items-center p-4",
        variant === "frame" ? "absolute inset-0" : variant === "absolute" ? "absolute inset-0" : "fixed inset-0",
        "bg-navy-950/45 backdrop-blur-[3px] animate-fade-in",
      )}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md animate-scale-in rounded-2xl border border-line bg-white p-5 shadow-float">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 place-items-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>
        <div className="space-y-3">{children}</div>
        {footer ? <div className="mt-5 flex justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  );

  if (variant === "frame") {
    return frame ? createPortal(overlay, frame) : null;
  }
  return overlay;
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11.5px] font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-canvas/60 px-3 py-2.5 text-[13px] text-ink outline-none transition placeholder:text-faint focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-500/10";

function smoothPath(values: number[], width: number, height: number, max: number) {
  if (!values.length) return { line: "", area: "", points: [] as Array<[number, number]> };
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map<[number, number]>((value, index) => [
    index * step,
    height - (value / (max || 1)) * height,
  ]);
  let line = `M ${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    line += ` C ${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }
  const area = `${line} L ${width},${height} L 0,${height} Z`;
  return { line, area, points };
}

export function AreaChart({
  data,
  height = 148,
  locale,
  formatValue,
}: {
  data: Array<{ label: string; income: number; spend: number }>;
  height?: number;
  locale: "en" | "fa";
  formatValue?: (value: number) => string;
}) {
  const id = useId().replace(/:/g, "");
  const width = 320;
  const chartHeight = 96;
  const max = Math.max(...data.map((d) => Math.max(d.income, d.spend)), 1) * 1.15;
  const spend = smoothPath(
    data.map((d) => d.spend),
    width,
    chartHeight,
    max,
  );
  const income = smoothPath(
    data.map((d) => d.income),
    width,
    chartHeight,
    max,
  );
  const fmt = formatValue ?? ((value: number) => String(Math.round(value)));

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${chartHeight + 22}`}
        style={{ height }}
        className="w-full overflow-visible"
        role="img"
        aria-label="Financial trend"
      >
        <defs>
          <linearGradient id={`spendFill-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B6DF6" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#3B6DF6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`incomeFill-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7B61FF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#7B61FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.33, 0.66, 1].map((ratio) => (
          <line
            key={ratio}
            x1={0}
            x2={width}
            y1={chartHeight * ratio}
            y2={chartHeight * ratio}
            stroke="#EFF2F8"
            strokeWidth={1}
            strokeDasharray="3 5"
          />
        ))}
        <path d={income.area} fill={`url(#incomeFill-${id})`} />
        <path d={spend.area} fill={`url(#spendFill-${id})`} />
        <path d={income.line} fill="none" stroke="#7B61FF" strokeWidth={1.8} strokeDasharray="4 4" />
        <path d={spend.line} fill="none" stroke="#2B5FE0" strokeWidth={2.2} strokeLinecap="round" />
        {spend.points.map(([x, y], index) => (
          <g key={index}>
            <circle cx={x} cy={y} r={index === data.length - 1 ? 3.6 : 2.4} fill="#fff" stroke="#2B5FE0" strokeWidth={2} />
            {index === data.length - 1 ? (
              <g>
                <rect
                  x={Math.min(width - 62, Math.max(0, x - 31))}
                  y={Math.max(-4, y - 28)}
                  width={62}
                  height={18}
                  rx={6}
                  fill="#0D1830"
                />
                <text
                  x={Math.min(width - 62, Math.max(0, x - 31)) + 31}
                  y={Math.max(-4, y - 28) + 12.5}
                  textAnchor="middle"
                  fill="#fff"
                  fontSize={9}
                  fontWeight={600}
                >
                  {fmt(data[index].spend)}
                </text>
              </g>
            ) : null}
          </g>
        ))}
        {data.map((point, index) => (
          <text
            key={point.label + index}
            x={(index / Math.max(1, data.length - 1)) * width}
            y={chartHeight + 16}
            textAnchor={index === 0 ? "start" : index === data.length - 1 ? "end" : "middle"}
            fontSize={9}
            fill="#9AA7BF"
          >
            {point.label}
          </text>
        ))}
      </svg>
      <div className="mt-1 flex items-center gap-4 text-[10.5px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-4 rounded-full bg-brand-500" /> {locale === "fa" ? "هزینه" : "Spend"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-4 rounded-full bg-violet-500" /> {locale === "fa" ? "درآمد" : "Income"}
        </span>
      </div>
    </div>
  );
}

export function Donut({
  value,
  size = 78,
  stroke = 8,
  tone = "blue",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: "blue" | "violet" | "white" | "mint";
  children?: ReactNode;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const colors: Record<string, string> = {
    blue: "#3B6DF6",
    violet: "#7B61FF",
    white: "#FFFFFF",
    mint: "#23B58C",
  };
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(13,24,48,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors[tone]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (clamped / 100) * circumference}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function Sparkline({ values, tone = "#3B6DF6" }: { values: number[]; tone?: string }) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const { line, area } = smoothPath(
    values.map((v) => (v - min) / (max - min || 1)),
    100,
    28,
    1,
  );
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 28" className="h-7 w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone} stopOpacity="0.22" />
          <stop offset="100%" stopColor={tone} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${id})`} />
      <path d={line} fill="none" stroke={tone} strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}
