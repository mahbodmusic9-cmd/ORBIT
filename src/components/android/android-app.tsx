"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BatteryFull,
  ChevronLeft,
  Signal,
  Sparkles,
  Wifi,
} from "lucide-react";
import { MarketView, WeatherView } from "@/components/modules/market-weather";
import { LifeView, PetsView } from "@/components/modules/pets-life";
import { ConnectView, RadarView, SpaceView, TimelineView, VaultView } from "@/components/modules/system-views";
import { useClock, useOrbit } from "@/components/orbit-provider";
import { cn } from "@/components/ui";
import { intlLocale, localizeDigits } from "@/lib/i18n";
import { BOTTOM_NAV, MORE_TILES, type AndroidScreen } from "./nav";
import { AndroidAuth, AndroidOnboarding, AndroidSplash } from "./splash-auth";
import {
  AndroidAssistant,
  AndroidCalendar,
  AndroidDashboard,
  AndroidDevices,
  AndroidFiles,
  AndroidFinance,
  AndroidNotes,
  AndroidNotifications,
  AndroidProfile,
  AndroidSearch,
  AndroidSettings,
} from "./screens";

type Phase = "splash" | "onboarding" | "auth" | "app";

export function AndroidApp({ hasSession }: { hasSession: boolean }) {
  const { workspace, locale, dir, metrics, t, refresh } = useOrbit();
  const [phase, setPhase] = useState<Phase>("splash");
  const [screen, setScreen] = useState<AndroidScreen>("dashboard");
  const now = useClock();

  useEffect(() => {
    const id = setTimeout(() => setPhase(hasSession ? "app" : "onboarding"), 2000);
    return () => clearTimeout(id);
  }, [hasSession]);

  const isDark =
    phase === "splash" ||
    phase === "auth" ||
    (phase === "app" && (screen === "dashboard" || screen === "profile"));
  const clock = now
    ? new Intl.DateTimeFormat(intlLocale(locale), { hour: "2-digit", minute: "2-digit", hour12: false }).format(now)
    : "--:--";

  const go = (next: AndroidScreen) => {
    setScreen(next);
  };

  const signOut = async () => {
    await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "logout" }),
    });
    window.location.href = "/";
  };

  const back = () => setScreen("dashboard");

  return (
    <div
      dir={dir}
      lang={locale}
      className={cn("relative flex h-full w-full flex-col overflow-hidden bg-canvas", locale === "fa" && "font-fa")}
    >
      {/* status bar */}
      <div
        className={cn(
          "relative z-30 flex h-7 shrink-0 items-center justify-between px-4 text-[10px] font-medium",
          isDark ? "bg-navy-950 text-white" : "border-b border-line-soft bg-white text-ink",
        )}
      >
        <span className="tabular">{clock}</span>
        <span className="absolute start-1/2 top-1.5 h-3.5 w-16 -translate-x-1/2 rounded-full bg-black/80 rtl:translate-x-1/2" aria-hidden="true" />
        <span className="flex items-center gap-1">
          <Signal size={11} />
          <Wifi size={11} />
          <span className={cn("inline-flex items-center gap-0.5", isDark ? "text-white" : "text-ink")}>
            <span className="text-[8px] tabular">{localizeDigits(78, locale)}</span>
            <BatteryFull size={12} />
          </span>
        </span>
      </div>

      <div className="thin-scroll relative flex-1 overflow-y-auto overscroll-contain">
        {phase === "splash" ? <AndroidSplash onDone={() => setPhase(hasSession ? "app" : "onboarding")} /> : null}
        {phase === "onboarding" ? (
          <AndroidOnboarding onDone={() => setPhase("auth")} onSkip={() => setPhase("auth")} />
        ) : null}
        {phase === "auth" ? (
          <AndroidAuth
            onDone={async () => {
              await refresh();
              setPhase("app");
            }}
          />
        ) : null}
        {phase === "app" ? (
          <>
            {screen === "dashboard" ? <AndroidDashboard onNavigate={go} /> : null}
            {screen === "notes" ? <AndroidNotes onBack={back} /> : null}
            {screen === "files" ? <AndroidFiles onBack={back} /> : null}
            {screen === "calendar" ? <AndroidCalendar onBack={back} /> : null}
            {screen === "finance" ? <AndroidFinance onBack={back} /> : null}
            {screen === "assistant" ? <AndroidAssistant onBack={back} /> : null}
            {screen === "devices" ? <AndroidDevices onBack={back} /> : null}
            {screen === "notifications" ? <AndroidNotifications onBack={back} /> : null}
            {screen === "settings" ? (
              <AndroidSettings onBack={back} onReplay={() => { setPhase("onboarding"); setScreen("dashboard"); }} onSignOut={signOut} />
            ) : null}
            {screen === "profile" ? <AndroidProfile onBack={back} onNavigate={go} onSignOut={signOut} /> : null}
            {screen === "search" ? <AndroidSearch onBack={back} onNavigate={go} /> : null}
            {screen === "more" ? (
              <div className="min-h-full pb-4">
                <div className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-white/95 px-3.5 py-2.5 backdrop-blur">
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{t("navMore")}</p>
                    <p className="text-[9.5px] text-muted">{locale === "fa" ? "همه ماژول‌های اوربیت" : "All ORBIT modules"}</p>
                  </div>
                  <span className="ms-auto rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-medium text-brand-600">{t("brandTagline")}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 p-3.5">
                  {MORE_TILES.map((tile) => (
                    <button key={tile.key} onClick={() => go(tile.key)} className="flex flex-col items-center gap-1 rounded-xl">
                      <span className={cn("grid size-11 place-items-center rounded-[14px] border border-line/60", tile.tint)}>
                        <tile.icon size={18} />
                      </span>
                      <span className="w-full truncate text-center text-[8.5px] text-ink-soft">{t(tile.label)}</span>
                    </button>
                  ))}
                </div>
                <div className="mx-3.5 rounded-2xl border border-line bg-white p-3">
                  <p className="text-[10.5px] font-semibold text-ink">{workspace.pet?.name ?? t("navPets")}</p>
                  <p className="mt-0.5 text-[9px] text-muted">{locale === "fa" ? "مراقبت روزانه و مینی‌گیم" : "Daily care and mini-games"}</p>
                  <button onClick={() => go("pets")} className="mt-2 inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-1 text-[9.5px] font-medium text-brand-600">
                    {t("navPets")} <ArrowRight size={10} className="rtl:rotate-180" />
                  </button>
                </div>
              </div>
            ) : null}
            {(["market", "weather", "pets", "life", "radar", "vault", "timeline", "connect", "space"] as const).includes(screen as never) ? (
              <MobileModule
                title={t(
                  screen === "market" ? "navMarket" : screen === "weather" ? "navWeather" : screen === "pets" ? "navPets" : screen === "life" ? "navLife" : screen === "radar" ? "navRadar" : screen === "vault" ? "navVault" : screen === "timeline" ? "navTimeline" : screen === "connect" ? "navConnect" : "navSpace",
                )}
                onBack={back}
              >
                {screen === "market" ? <MarketView /> : null}
                {screen === "weather" ? <WeatherView /> : null}
                {screen === "pets" ? <PetsView /> : null}
                {screen === "life" ? <LifeView /> : null}
                {screen === "radar" ? <RadarView /> : null}
                {screen === "vault" ? <VaultView /> : null}
                {screen === "timeline" ? <TimelineView /> : null}
                {screen === "connect" ? <ConnectView /> : null}
                {screen === "space" ? <SpaceView onNavigate={(target) => go((target === "life" ? "life" : target) as AndroidScreen)} /> : null}
              </MobileModule>
            ) : null}
          </>
        ) : null}
      </div>

      {phase === "app" ? (
        <nav className="relative z-20 shrink-0 border-t border-line bg-white/95 px-2 pb-1.5 pt-1.5 backdrop-blur-xl">
          <div className="flex items-end justify-between">
            {BOTTOM_NAV.map((item) => {
              const active = screen === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => go(item.key)}
                  className="relative flex w-[20%] flex-col items-center gap-1 py-1"
                >
                  <span className={cn("relative grid size-8 place-items-center rounded-xl transition", active ? "bg-brand-50 text-brand-600" : "text-faint")}>
                    <item.icon size={19} strokeWidth={active ? 2.2 : 1.8} />
                    {active ? <span className="absolute -bottom-1 size-1 rounded-full bg-brand-500" /> : null}
                    {item.key === "more" && metrics.unread > 0 ? (
                      <span className="absolute -end-1 -top-0.5 size-1.5 rounded-full bg-rose-500" />
                    ) : null}
                  </span>
                  <span className={cn("text-[8.5px]", active ? "font-semibold text-brand-600" : "text-muted")}>{t(item.label)}</span>
                </button>
              );
            })}
          </div>
          <div className="mx-auto mt-1 h-1 w-24 rounded-full bg-ink/15" />
        </nav>
      ) : null}

      {workspace.notes.length === 0 && phase === "app" ? (
        <button
          onClick={back}
          className="absolute bottom-20 start-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1.5 text-[10px] font-medium text-white shadow-float"
        >
          {locale === "fa" ? "شروع کنید" : "Get started"} <ArrowRight size={11} className="rtl:rotate-180" />
        </button>
      ) : null}
    </div>
  );
}

function MobileModule({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div className="min-h-full pb-4">
      <div className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-line bg-white/95 px-3.5 py-2.5 backdrop-blur">
        <button onClick={onBack} aria-label="Back" className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-soft">
          <ChevronLeft size={16} className="rtl:rotate-180" />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-[14.5px] font-semibold text-ink">{title}</h2>
      </div>
      <div className="p-3.5">{children}</div>
    </div>
  );
}
