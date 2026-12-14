"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  Fingerprint,
  Globe2,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  Zap,
} from "lucide-react";
import { OrbitLogo, OrbitMark } from "@/components/brand";
import { useOrbit } from "@/components/orbit-provider";
import { Button, Pill, cn } from "@/components/ui";
import { localizeDigits } from "@/lib/i18n";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/types";

export function AndroidSplash({ onDone }: { onDone: () => void }) {
  const { t, locale, workspace, setLocale } = useOrbit();
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 px-8 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -end-20 -top-16 size-64 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -bottom-24 -start-16 size-72 rounded-full bg-violet-500/25 blur-3xl" />
        <svg viewBox="0 0 400 400" className="absolute inset-0 m-auto size-[340px] opacity-50" fill="none" aria-hidden="true">
          <circle cx="200" cy="200" r="150" stroke="rgba(255,255,255,0.12)" strokeDasharray="2 9" className="orbit-ring" />
          <ellipse cx="200" cy="200" rx="172" ry="58" transform="rotate(-24 200 200)" stroke="rgba(140,165,255,0.4)" strokeWidth="1" />
          <ellipse cx="200" cy="200" rx="120" ry="40" transform="rotate(-24 200 200)" stroke="rgba(255,255,255,0.12)" />
          <circle cx="335" cy="132" r="3" fill="#9A85FF" />
          <circle cx="78" cy="276" r="2.5" fill="#6690FF" />
        </svg>
      </div>

      <div className="absolute end-4 top-0 flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-0.5 text-[9.5px]">
        {(["en", "fa"] as const).map((code) => (
          <button
            key={code}
            onClick={() => setLocale(code)}
            className={cn("rounded-full px-2 py-1", locale === code ? "bg-white text-navy-900" : "text-white/60")}
          >
            {code === "en" ? "EN" : "فا"}
          </button>
        ))}
      </div>

      <div className="relative animate-scale-in">
        <span className="grid size-[104px] place-items-center rounded-[30px] border border-white/15 bg-white/8 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] backdrop-blur">
          <OrbitMark size={62} variant="white" />
        </span>
      </div>
      <h1 className="relative mt-6 text-[34px] font-semibold leading-none tracking-[0.3em]">ORBIT</h1>
      <p className="relative mt-3 max-w-[230px] text-center text-[12px] leading-relaxed text-white/55">
        {t("brandTagline")}
      </p>
      <p className="relative mt-1 max-w-[240px] text-center text-[11px] leading-relaxed text-white/35">
        {locale === "fa" ? "همه‌چیز، در یک مدار." : "Everything, in one orbit."}
      </p>

      <div className="relative mt-10 w-full max-w-[240px]">
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/12">
          <div className="h-full w-1/2 animate-[shimmer_1.4s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-brand-400 via-violet-300 to-brand-400" style={{ backgroundSize: "200% 100%" }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-[9.5px] text-white/40">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck size={10} /> Secure sync</span>
          <span>{localizeDigits(3, locale)} {locale === "fa" ? "دستگاه" : "devices"}</span>
        </div>
      </div>

      <button
        onClick={onDone}
        className="absolute bottom-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[10.5px] text-white/70 backdrop-blur transition hover:bg-white/15 hover:text-white"
      >
        {workspace.notes.length > 0 ? (locale === "fa" ? "ورود سریع" : "Skip intro") : t("next")}
        <ArrowRight size={11} className="rtl:rotate-180" />
      </button>
    </div>
  );
}

const SLIDES = [
  {
    key: 1,
    title: "onboard1Title",
    body: "onboard1Body",
    tint: "from-brand-500 to-violet-500",
  },
  {
    key: 2,
    title: "onboard2Title",
    body: "onboard2Body",
    tint: "from-navy-900 to-navy-700",
  },
  {
    key: 3,
    title: "onboard3Title",
    body: "onboard3Body",
    tint: "from-violet-500 to-brand-500",
  },
] as const;

export function AndroidOnboarding({
  onDone,
  onSkip,
}: {
  onDone: () => void;
  onSkip: () => void;
}) {
  const { t, locale, setLocale } = useOrbit();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <div className="flex items-center justify-between px-5 pt-3">
        <OrbitLogo size={20} showWordmark />
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 rounded-full border border-line bg-canvas p-0.5 text-[9.5px]">
            {(["en", "fa"] as const).map((code) => (
              <button
                key={code}
                onClick={() => setLocale(code)}
                className={cn("rounded-full px-1.5 py-1", locale === code ? "bg-white text-brand-600 shadow-sm" : "text-muted")}
              >
                {code === "en" ? "EN" : "فا"}
              </button>
            ))}
          </div>
          <button onClick={onSkip} className="text-[11px] font-medium text-muted">
            {t("onboardingSkip")}
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-4">
        <div className={cn("relative overflow-hidden rounded-[26px] bg-gradient-to-br p-4", slide.tint)}>
          <div className="pointer-events-none absolute -end-8 -top-10 size-36 rounded-full bg-white/20 blur-2xl" />
          {index === 0 ? <SlideDevices /> : null}
          {index === 1 ? <SlideDay /> : null}
          {index === 2 ? <SlideAi /> : null}
        </div>

        <div className="mt-6">
          <div className="flex items-center gap-1.5">
            {SLIDES.map((item, i) => (
              <span
                key={item.key}
                className={cn("h-1.5 rounded-full transition-all", i === index ? "w-6 bg-brand-500" : "w-1.5 bg-line")}
              />
            ))}
            <span className="ms-auto text-[10px] font-medium tabular text-faint">
              {localizeDigits(index + 1, locale)} / {localizeDigits(SLIDES.length, locale)}
            </span>
          </div>
          <h2 className="mt-4 text-[23px] font-semibold leading-tight tracking-[-0.03em] text-navy-900">{t(slide.title)}</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{t(slide.body)}</p>
        </div>

        <div className="mt-auto pb-6 pt-6">
          <div className="flex items-center gap-2">
            {index > 0 ? (
              <button
                onClick={() => setIndex((value) => Math.max(0, value - 1))}
                className="grid size-11 place-items-center rounded-2xl border border-line text-ink-soft transition hover:bg-canvas"
                aria-label={t("back")}
              >
                <ChevronLeft size={17} className="rtl:rotate-180" />
              </button>
            ) : null}
            <Button
              size="lg"
              className="h-12 flex-1 rounded-2xl"
              onClick={() => (isLast ? onDone() : setIndex((value) => value + 1))}
            >
              {isLast ? t("getStarted") : t("next")}
              <ArrowRight size={15} className="rtl:rotate-180" />
            </Button>
          </div>
          <button onClick={onSkip} className="mt-3 w-full text-center text-[11px] text-muted transition hover:text-ink">
            {locale === "fa" ? "فعلاً رد کن، بعداً تنظیم می‌کنم" : "Explore the app first"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SlideDevices() {
  return (
    <div className="relative h-[236px]">
      <div className="absolute start-2 top-6 w-[190px] rounded-xl border border-white/15 bg-white/12 p-2 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-white/50" />
          <span className="size-1.5 rounded-full bg-white/30" />
          <span className="h-1.5 flex-1 rounded-full bg-white/25" />
        </div>
        <div className="mt-2 flex gap-1.5">
          <div className="w-9 space-y-1 rounded-md bg-white/15 p-1">
            {[1, 2, 3, 4, 5].map((n) => <div key={n} className="h-1 rounded-full bg-white/30" />)}
          </div>
          <div className="flex-1 space-y-1.5">
            <div className="h-8 rounded-md bg-white/20 p-1.5">
              <div className="h-1 w-2/3 rounded-full bg-white/50" />
              <div className="mt-1 h-1 w-1/2 rounded-full bg-white/30" />
            </div>
            <div className="flex gap-1">
              {[1, 2, 3].map((n) => <div key={n} className="h-7 flex-1 rounded-md bg-white/15" />)}
            </div>
            <div className="h-10 rounded-md bg-white/12" />
          </div>
        </div>
      </div>
      <div className="absolute bottom-2 end-2 w-[104px] rounded-[18px] border border-white/25 bg-navy-900 p-1.5 shadow-2xl">
        <div className="rounded-[13px] bg-white/95 p-1.5">
          <div className="h-8 rounded-lg bg-gradient-to-br from-navy-900 to-navy-700 p-1.5">
            <div className="h-1 w-2/3 rounded-full bg-white/60" />
            <div className="mt-1 h-1 w-1/3 rounded-full bg-white/25" />
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            <div className="h-5 rounded bg-canvas" />
            <div className="h-5 rounded bg-canvas" />
          </div>
          <div className="mt-1 h-8 rounded bg-canvas" />
        </div>
      </div>
      <div className="absolute bottom-12 start-6 rounded-lg border border-white/25 bg-white px-2 py-1 shadow-lg">
        <p className="inline-flex items-center gap-1 text-[8px] font-semibold text-navy-900"><Zap size={8} className="text-brand-500" /> 1.4 GB synced</p>
      </div>
      <div className="absolute end-4 top-3 grid size-8 place-items-center rounded-full bg-white/20 backdrop-blur">
        <Fingerprint size={15} className="text-white" />
      </div>
    </div>
  );
}

function SlideDay() {
  return (
    <div className="h-[236px] space-y-2">
      <div className="rounded-xl border border-white/15 bg-white/10 p-2.5 backdrop-blur">
        <p className="text-[9px] text-white/50">MON · 12 MAY</p>
        <p className="mt-0.5 text-[13px] font-semibold">Today, in focus</p>
        <div className="mt-2 space-y-1.5">
          {[
            { time: "10:30", label: "Design review", done: true },
            { time: "14:00", label: "Motion studies", done: false },
          ].map((item) => (
            <div key={item.time} className="flex items-center gap-2 rounded-lg bg-white/95 p-1.5">
              <span className="grid size-4 place-items-center rounded-full bg-brand-500 text-white">
                {item.done ? <Check size={9} strokeWidth={3} /> : null}
              </span>
              <span className="text-[8px] font-medium text-navy-900">{item.label}</span>
              <span className="ms-auto text-[7.5px] text-muted">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <div className="flex-1 rounded-xl border border-white/15 bg-white/10 p-2 backdrop-blur">
          <p className="text-[8px] text-white/50">Expenses</p>
          <p className="text-[13px] font-semibold">$2,181</p>
          <div className="mt-1.5 flex items-end gap-0.5">
            {[10, 16, 12, 22, 18, 28].map((h, i) => (
              <span key={i} className={cn("w-2 rounded-sm", i === 5 ? "bg-violet-300" : "bg-white/30")} style={{ height: h }} />
            ))}
          </div>
        </div>
        <div className="flex-1 rounded-xl border border-white/15 bg-white/10 p-2 backdrop-blur">
          <p className="text-[8px] text-white/50">Storage</p>
          <p className="text-[13px] font-semibold">139 GB</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/20">
            <div className="h-full w-[54%] rounded-full bg-white/80" />
          </div>
          <p className="mt-1 text-[7.5px] text-white/50">54% used · 117 GB free</p>
        </div>
      </div>
    </div>
  );
}

function SlideAi() {
  return (
    <div className="flex h-[236px] flex-col justify-center gap-2">
      <div className="ms-auto max-w-[76%] rounded-2xl rounded-te-md bg-white/95 px-2.5 py-2 shadow-lg">
        <p className="text-[9px] font-medium text-navy-900">Plan my day around the design review.</p>
      </div>
      <div className="max-w-[86%] rounded-2xl rounded-ts-md border border-white/20 bg-white/12 p-2.5 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <OrbitMark size={13} variant="white" />
          <p className="text-[8.5px] font-semibold text-white">ORBIT AI</p>
          <Sparkles size={9} className="text-violet-200" />
        </div>
        <p className="mt-1.5 text-[8.5px] leading-relaxed text-white/80">
          I blocked 09:00–11:00 for onboarding illustrations, then moved your 4 open tasks before the 10:30 review. Want a summary of the week too?
        </p>
        <div className="mt-2 flex gap-1">
          {["Yes, summarize", "Reschedule"].map((chip) => (
            <span key={chip} className="rounded-full border border-white/25 px-1.5 py-0.5 text-[7.5px] text-white/80">{chip}</span>
          ))}
        </div>
      </div>
      <div className="mx-auto flex items-center gap-2 rounded-full border border-white/20 bg-white/12 px-2.5 py-1.5 backdrop-blur">
        <Pill tone="dark"><Sparkles size={8} /> context</Pill>
        <span className="text-[8px] text-white/60">12 notes · 4 files · 3 devices</span>
      </div>
    </div>
  );
}

export function AndroidAuth({ onDone }: { onDone: () => void }) {
  const { t, locale, setLocale } = useOrbit();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (payload: { mode: "login" | "register" | "demo" }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: payload.mode,
          email: payload.mode === "demo" ? DEMO_EMAIL : email,
          password: payload.mode === "demo" ? DEMO_PASSWORD : password,
          name,
        }),
      });
      const data = (await response.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        onDone();
      } else {
        setError(payload.mode === "login" ? t("authError") : data.error ?? t("authError"));
      }
    } catch {
      setError(t("authError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto bg-white">
      <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-5 pb-8 pt-4 text-white">
        <div className="pointer-events-none absolute -end-10 -top-16 size-48 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <OrbitLogo size={20} tone="white" showWordmark />
          <div className="flex items-center gap-0.5 rounded-full border border-white/15 bg-white/10 p-0.5 text-[9.5px]">
            {(["en", "fa"] as const).map((code) => (
              <button
                key={code}
                onClick={() => setLocale(code)}
                className={cn("rounded-full px-1.5 py-1", locale === code ? "bg-white text-navy-900" : "text-white/60")}
              >
                {code === "en" ? "EN" : "فا"}
              </button>
            ))}
          </div>
        </div>
        <h2 className="relative mt-5 text-[24px] font-semibold leading-tight tracking-[-0.03em]">
          {mode === "login" ? t("welcomeBack") : t("signUp")}
        </h2>
        <p className="relative mt-1.5 text-[11.5px] leading-relaxed text-white/55">{t("authSubtitle")}</p>
        <div className="relative mt-4 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/8 px-2 py-0.5 text-[9px] text-white/65"><ShieldCheck size={9} /> {t("syncAcrossDevices")}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/8 px-2 py-0.5 text-[9px] text-white/65"><Globe2 size={9} /> {t("language")}: EN · فا</span>
        </div>
      </div>

      <div className="relative -mt-4 flex flex-1 flex-col rounded-t-[26px] bg-white px-5 pb-5 pt-4">
        <div className="flex rounded-xl bg-canvas p-1">
          {(["login", "register"] as const).map((item) => (
            <button
              key={item}
              onClick={() => { setMode(item); setError(null); }}
              className={cn(
                "flex-1 rounded-lg py-2 text-[11.5px] font-medium transition",
                mode === item ? "bg-white text-brand-600 shadow-sm" : "text-muted",
              )}
            >
              {item === "login" ? t("signIn") : t("signUp")}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-2.5">
          {mode === "register" ? (
            <label className="flex items-center gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2.5 focus-within:border-brand-300 focus-within:bg-white">
              <UserRound size={14} className="text-faint" />
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t("fullName")}
                className="h-5 flex-1 bg-transparent text-[12px] outline-none placeholder:text-faint"
              />
            </label>
          ) : null}
          <label className="flex items-center gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2.5 focus-within:border-brand-300 focus-within:bg-white">
            <Mail size={14} className="text-faint" />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("email")}
              className="h-5 min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-faint"
            />
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2.5 focus-within:border-brand-300 focus-within:bg-white">
            <Lock size={14} className="text-faint" />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t("password")}
              className="h-5 min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-faint"
            />
            <button onClick={() => setShowPassword((value) => !value)} aria-label="Toggle password" className="text-faint">
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </label>
        </div>

        {error ? <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[10.5px] text-rose-500">{error}</p> : null}

        <Button
          size="lg"
          className="mt-3 h-11 w-full rounded-xl"
          onClick={() => void submit({ mode })}
          disabled={loading}
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : null}
          {mode === "login" ? t("signIn") : t("signUp")}
          <ArrowRight size={14} className="rtl:rotate-180" />
        </Button>

        <div className="my-3 flex items-center gap-2 text-[9.5px] text-faint">
          <span className="h-px flex-1 bg-line" />
          {locale === "fa" ? "یا" : "or"}
          <span className="h-px flex-1 bg-line" />
        </div>

        <button
          onClick={() => void submit({ mode: "demo" })}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-start transition hover:border-brand-200 hover:bg-brand-50/40"
        >
          <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-navy-800 to-brand-600 text-white">
            <Fingerprint size={15} />
          </span>
          <span className="flex-1">
            <span className="block text-[11.5px] font-medium text-ink">{t("continueDemo")}</span>
            <span className="block text-[9.5px] text-muted">{DEMO_EMAIL} · {DEMO_PASSWORD}</span>
          </span>
          <ArrowRight size={13} className="text-faint rtl:rotate-180" />
        </button>

        <button onClick={onDone} className="mt-3 w-full text-center text-[10.5px] text-muted transition hover:text-ink">
          {locale === "fa" ? "مشاهده بدون حساب" : "Preview the app without an account"}
        </button>

        <p className="mt-auto pt-4 text-center text-[9px] leading-relaxed text-faint">
          {locale === "fa" ? "با ادامه، شرایط و حریم خصوصی اوربیت را می‌پذیرید." : "By continuing you accept the ORBIT terms and privacy policy."}
        </p>
      </div>
    </div>
  );
}
