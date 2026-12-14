import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  Check,
  Download,
  Files,
  Fingerprint,
  LayoutDashboard,
  MessageSquareText,
  MonitorSmartphone,
  NotebookPen,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
  Wifi,
} from "lucide-react";
import { AndroidApp } from "@/components/android/android-app";
import { OrbitLogo, OrbitMark } from "@/components/brand";
import { OrbitProvider } from "@/components/orbit-provider";
import { getCurrentWorkspace } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ORBIT for Android — Mobile command center",
  description: "The ORBIT Android app: splash, onboarding, dashboard, notes, files, calendar, finance, AI, devices and settings.",
};

const SCREEN_LIST = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Notes", icon: NotebookPen },
  { label: "Files", icon: Files },
  { label: "Calendar", icon: CalendarDays },
  { label: "Finance", icon: Wallet },
  { label: "ORBIT AI", icon: MessageSquareText },
  { label: "Devices", icon: MonitorSmartphone },
  { label: "Notifications", icon: Bell },
  { label: "Settings", icon: Settings },
  { label: "Profile", icon: Fingerprint },
  { label: "Search", icon: Search },
];

export default async function AndroidPage() {
  const { workspace, hasSession } = await getCurrentWorkspace();

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-[#080F22]">
      <div className="pointer-events-none absolute inset-0 ring-grid opacity-50" />
      <div className="pointer-events-none absolute -top-24 start-1/3 size-[420px] rounded-full bg-brand-600/22 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 end-1/4 size-[460px] rounded-full bg-violet-600/20 blur-[130px]" />

      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col items-center justify-center gap-8 px-0 py-0 lg:flex-row lg:items-center lg:gap-12 lg:px-6 lg:py-10">
        <div className="hidden w-full max-w-[286px] text-white lg:block">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10.5px] text-white/60 transition hover:bg-white/10 hover:text-white">
            <ArrowLeft size={11} className="rtl:rotate-180" /> ORBIT platform
          </Link>
          <div className="mt-6 flex items-center gap-2.5">
            <span className="grid size-11 place-items-center rounded-2xl border border-white/12 bg-white/8">
              <OrbitMark size={26} variant="white" />
            </span>
            <div>
              <p className="text-[17px] font-semibold tracking-[0.22em]">ORBIT</p>
              <p className="text-[10px] text-white/50">Your Digital Command Center</p>
            </div>
          </div>
          <h1 className="mt-5 text-[28px] font-semibold leading-tight tracking-[-0.03em]">ORBIT for Android</h1>
          <p className="mt-2 text-[12px] leading-relaxed text-white/55">
            A touch-first command center: onboarding, authentication, dashboard and every module of
            the ORBIT ecosystem, fully localized for English and Persian.
          </p>

          <div className="mt-5 rounded-2xl border border-white/12 bg-white/6 p-3.5 backdrop-blur">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] font-medium text-white">
                <Smartphone size={14} className="text-violet-300" /> ORBIT 3.0.4 · APK
              </span>
              <span className="rounded-full bg-mint-500/15 px-2 py-0.5 text-[9px] text-mint-300">Signed</span>
            </div>
            <div className="mt-2 space-y-1.5 text-[10.5px] text-white/55">
              <p className="flex items-center justify-between"><span>Package</span><span className="text-white/80">app.orbit.center</span></p>
              <p className="flex items-center justify-between"><span>Minimum</span><span className="text-white/80">Android 10</span></p>
              <p className="flex items-center justify-between"><span>Architecture</span><span className="text-white/80">arm64-v8a</span></p>
              <p className="flex items-center justify-between"><span>Size</span><span className="text-white/80">46.2 MB</span></p>
            </div>
            <button className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-[11px] font-semibold text-navy-900">
              <Download size={13} /> Download .apk
            </button>
          </div>

          <div className="mt-4 space-y-1.5">
            {[
              { icon: ShieldCheck, label: "Biometric-ready authentication" },
              { icon: Wifi, label: "Cross-device sync with Windows" },
              { icon: Sparkles, label: "ORBIT AI with workspace context" },
            ].map((item) => (
              <p key={item.label} className="flex items-center gap-2 text-[10.5px] text-white/55">
                <Check size={11} className="text-mint-400" /> {item.label}
              </p>
            ))}
          </div>
        </div>

        {/* phone */}
        <div className="relative h-[100dvh] w-full max-w-[430px] sm:my-4 sm:h-[calc(100dvh-2rem)] sm:max-h-[880px] sm:rounded-[42px] sm:border sm:border-white/15 sm:bg-[#0B1226] sm:p-[9px] sm:shadow-window lg:my-0 lg:h-[840px] lg:max-h-[92dvh] lg:w-[404px] lg:shrink-0 lg:rounded-[46px] lg:p-[10px]">
          <div id="orbit-frame" className="relative h-full w-full overflow-hidden bg-canvas sm:rounded-[34px] lg:rounded-[38px]">
            <OrbitProvider initialWorkspace={workspace} hasSession={hasSession} scopeDirection={false}>
              <AndroidApp hasSession={hasSession} />
            </OrbitProvider>
          </div>
          <div className="pointer-events-none absolute -bottom-1 start-1/2 hidden h-1 w-28 -translate-x-1/2 rounded-full bg-white/25 lg:block" />
        </div>

        <div className="hidden w-full max-w-[220px] lg:block">
          <div className="flex items-center justify-between">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/40">Screens included</p>
            <span className="text-[9px] text-white/30">25</span>
          </div>
          <div className="mt-3 space-y-1">
            {SCREEN_LIST.map((screen) => (
              <div key={screen.label} className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/4 px-2 py-1.5">
                <screen.icon size={12} className="text-violet-300" />
                <span className="text-[10.5px] text-white/65">{screen.label}</span>
              </div>
            ))}
            <div className="flex items-center gap-2 rounded-lg border border-white/8 bg-white/4 px-2 py-1.5">
              <Sparkles size={12} className="text-violet-300" />
              <span className="text-[10.5px] text-white/65">Splash · Onboarding · Login</span>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
            <OrbitLogo size={18} tone="white" showWordmark />
            <p className="mt-2 text-[9.5px] leading-relaxed text-white/45">
              Fully responsive RTL and LTR. Try the language switch on the splash screen or in Settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
