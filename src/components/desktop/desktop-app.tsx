"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Command,
  Files,
  Languages,
  Loader2,
  LogOut,
  Maximize2,
  Minus,
  NotebookPen,
  Search,
  Settings,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { OrbitLogo, OrbitMark, WindowControls } from "@/components/brand";
import { useOrbit } from "@/components/orbit-provider";
import {
  Avatar,
  Button,
  IconButton,
  Pill,
  cn,
} from "@/components/ui";
import { formatDate, formatMoney, formatTime, relativeTime } from "@/lib/i18n";
import { DESK_NAV, type DeskView } from "./nav";
import { DesktopDashboard } from "./dashboard";
import { CalendarModule, FilesModule, FinanceModule, NotesModule } from "./modules";
import { AssistantModule, DevicesModule, SettingsModule } from "./panels";
import { MarketView, WeatherView } from "@/components/modules/market-weather";
import { LifeView, PetsView } from "@/components/modules/pets-life";
import { ConnectView, RadarView, SpaceView, TimelineView, VaultView } from "@/components/modules/system-views";

type SearchResults = {
  notes: Array<{ id: string; title: string; body: string; tag: string }>;
  files: Array<{ id: string; name: string; folder: string; kind: string }>;
  events: Array<{ id: string; title: string; startsAt: string; kind: string; type: string }>;
};

export function DesktopApp() {
  const { workspace, t, locale, dir, metrics, run, pending, toast, setLocale, notify } = useOrbit();
  const [view, setView] = useState<DeskView>("dashboard");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const unread = metrics.unread;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchRef.current?.focus(), 60);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults(null);
      return;
    }
    setSearching(true);
    const id = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = (await response.json()) as SearchResults;
        setResults({
          notes: data.notes ?? [],
          files: data.files ?? [],
          events: data.events ?? [],
        });
      } catch {
        setResults({ notes: [], files: [], events: [] });
      } finally {
        setSearching(false);
      }
    }, 230);
    return () => clearTimeout(id);
  }, [query]);

  const activeLabel = useMemo(() => {
    const item = DESK_NAV.find((nav) => nav.key === view);
    return item ? t(item.label) : t("navDashboard");
  }, [view, t]);

  const handleSignOut = async () => {
    await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "logout" }),
    });
    window.location.href = "/";
  };

  const resultCount =
    (results?.notes.length ?? 0) + (results?.files.length ?? 0) + (results?.events.length ?? 0);

  return (
    <div
      dir={dir}
      lang={locale}
      className={cn(
        "relative flex h-[calc(100dvh-1.5rem)] w-full max-w-[1560px] flex-col overflow-hidden rounded-[18px] border border-white/12 bg-white shadow-window sm:h-[calc(100dvh-2rem)] lg:h-[calc(100dvh-2.5rem)]",
        locale === "fa" && "font-fa",
      )}
    >
      {/* window chrome */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-line bg-[#FBFCFE] px-3">
        <div className="flex min-w-0 items-center gap-2">
          <OrbitMark size={15} />
          <span className="text-[11.5px] font-semibold tracking-[-0.01em] text-ink">ORBIT</span>
          <span className="hidden text-[11px] text-faint sm:inline">— {t("brandTagline")}</span>
          <Pill tone="blue" className="ms-1 hidden sm:inline-flex">Windows 11</Pill>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-md border border-line bg-white px-2 py-1 text-[10px] text-faint lg:flex">
            <Command size={10} /> K
            <span className="text-faint/70">{t("search")}</span>
          </div>
          <div className="hidden items-center sm:flex">
            <button aria-label="Minimize" className="grid size-7 place-items-center rounded-md text-ink/40 transition hover:bg-black/5">
              <Minus size={12} />
            </button>
            <button aria-label="Maximize" className="grid size-7 place-items-center rounded-md text-ink/40 transition hover:bg-black/5">
              <Maximize2 size={11} />
            </button>
            <button aria-label="Close" className="grid size-7 place-items-center rounded-md text-ink/40 transition hover:bg-rose-500 hover:text-white">
              <X size={12} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* sidebar */}
        <aside className="flex w-[68px] shrink-0 flex-col border-e border-line bg-white xl:w-[236px]">
          <div className="flex h-[70px] items-center justify-center border-b border-line px-3 xl:justify-start">
            <OrbitLogo size={24} showWordmark={false} />
            <div className="ms-2.5 hidden min-w-0 xl:block">
              <p className="text-[15px] font-semibold leading-none tracking-[0.2em] text-navy-900">ORBIT</p>
              <p className="mt-1 truncate text-[9.5px] text-muted">{t("brandTagline")}</p>
            </div>
          </div>

          <nav className="thin-scroll flex-1 overflow-y-auto px-2.5 py-3">
            <p className="mb-1.5 hidden px-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-faint xl:block">
              {t("navWorkspace")}
            </p>
            <div className="space-y-1">
              {DESK_NAV.filter((item) => item.group === "workspace").map((item) => (
                <NavButton
                  key={item.key}
                  active={view === item.key}
                  label={t(item.label)}
                  icon={<item.icon size={18} strokeWidth={1.8} />}
                  badge={item.key === "notes" ? workspace.notes.length : undefined}
                  onClick={() => setView(item.key)}
                />
              ))}
            </div>
            <p className="mb-1.5 mt-4 hidden px-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-faint xl:block">
              {t("navSystem")}
            </p>
            <div className="space-y-1">
              {DESK_NAV.filter((item) => item.group === "universe").map((item) => (
                <NavButton
                  key={item.key}
                  active={view === item.key}
                  label={t(item.label)}
                  icon={<item.icon size={18} strokeWidth={1.8} />}
                  onClick={() => setView(item.key)}
                />
              ))}
            </div>
            <p className="mb-1.5 mt-4 hidden px-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-faint xl:block">
              {t("navSystem")} · {t("security")}
            </p>
            <div className="space-y-1">
              {DESK_NAV.filter((item) => item.group === "system").map((item) => (
                <NavButton
                  key={item.key}
                  active={view === item.key}
                  label={t(item.label)}
                  icon={<item.icon size={18} strokeWidth={1.8} />}
                  onClick={() => setView(item.key)}
                />
              ))}
            </div>
          </nav>

          <div className="space-y-2 border-t border-line p-2.5">
            <div className="relative hidden overflow-hidden rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 p-3 text-white xl:block">
              <div className="absolute -end-5 -top-6 size-16 rounded-full bg-brand-500/40 blur-xl" />
              <div className="relative">
                <Sparkles size={14} className="text-violet-300" />
                <p className="mt-1.5 text-[11.5px] font-semibold">ORBIT Pro</p>
                <p className="mt-0.5 text-[10px] leading-snug text-white/60">
                  {metrics.storageTotalGb} GB cloud · AI copilot · 3 devices
                </p>
                <button
                  onClick={() => setView("settings")}
                  className="mt-2 inline-flex items-center gap-1 rounded-md bg-white/12 px-2 py-1 text-[10px] font-medium text-white ring-1 ring-white/15 transition hover:bg-white/20"
                >
                  {t("plan")} <ChevronRight size={10} className="rtl:rotate-180" />
                </button>
              </div>
            </div>
            <button
              onClick={() => setProfileOpen((open) => !open)}
              className="flex w-full items-center gap-2 rounded-xl p-1.5 transition hover:bg-canvas"
            >
              <Avatar name={workspace.user.name} size={30} status />
              <span className="hidden min-w-0 flex-1 text-start xl:block">
                <span className="block truncate text-[11.5px] font-semibold text-ink">{workspace.user.name}</span>
                <span className="block truncate text-[9.5px] text-muted">{workspace.user.role}</span>
              </span>
              <ChevronDown size={13} className="hidden text-faint xl:block" />
            </button>
          </div>
        </aside>

        {/* main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[70px] shrink-0 items-center gap-3 border-b border-line bg-white/92 px-4 backdrop-blur lg:px-5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] text-faint">
                <span>{t("navWorkspace")}</span>
                <ChevronRight size={9} className="rtl:rotate-180" />
                <span className="text-ink-soft">{activeLabel}</span>
              </div>
              <h1 className="truncate text-[15.5px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                {activeLabel}
              </h1>
            </div>

            <button
              onClick={() => {
                setSearchOpen(true);
                setTimeout(() => searchRef.current?.focus(), 60);
              }}
              className="group mx-auto hidden h-9 w-full max-w-md items-center gap-2 rounded-xl border border-line bg-canvas/70 px-3 text-[12px] text-faint transition hover:border-brand-200 hover:bg-white md:flex"
            >
              <Search size={14} className="text-faint" />
              <span className="flex-1 text-start">{t("searchPlaceholder")}</span>
              <kbd className="rounded border border-line bg-white px-1.5 py-0.5 text-[9.5px] text-muted">
                ⌘K
              </kbd>
            </button>

            <div className="ms-auto flex items-center gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                className="hidden sm:inline-flex"
                onClick={() => setView("notes")}
              >
                <NotebookPen size={13} /> {t("newNote")}
              </Button>
              <div className="relative">
                <IconButton label={t("navNotifications")} onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }} className="relative">
                  <Bell size={16} />
                  {unread > 0 ? (
                    <span className="absolute -end-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-rose-500 text-[9px] font-semibold text-white ring-2 ring-white">
                      {unread}
                    </span>
                  ) : null}
                </IconButton>
                {notifOpen ? (
                  <NotificationsPanel onClose={() => setNotifOpen(false)} onNavigate={(target) => { setNotifOpen(false); setView(target); }} />
                ) : null}
              </div>
              <div className="mx-1 h-6 w-px bg-line" />
              <button
                onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
                className="flex items-center gap-2 rounded-xl p-0.5 pe-1 transition hover:bg-canvas"
              >
                <Avatar name={workspace.user.name} size={30} status />
                <span className="hidden text-start lg:block">
                  <span className="block text-[11.5px] font-semibold leading-tight text-ink">{workspace.user.name.split(" ")[0]}</span>
                  <span className="block text-[9.5px] leading-tight text-muted">{workspace.user.plan}</span>
                </span>
                <ChevronDown size={13} className="text-faint" />
              </button>
            </div>
          </header>

          <div className="thin-scroll relative flex-1 overflow-y-auto bg-canvas">
            <div className="mx-auto w-full max-w-[1240px] px-4 py-5 lg:px-6">
              {view === "dashboard" ? <DesktopDashboard onNavigate={setView} /> : null}
              {view === "notes" ? <NotesModule /> : null}
              {view === "files" ? <FilesModule /> : null}
              {view === "calendar" ? <CalendarModule /> : null}
              {view === "finance" ? <FinanceModule /> : null}
              {view === "life" ? <LifeView /> : null}
              {view === "market" ? <MarketView /> : null}
              {view === "pets" ? <PetsView /> : null}
              {view === "connect" ? <ConnectView /> : null}
              {view === "radar" ? <RadarView /> : null}
              {view === "vault" ? <VaultView /> : null}
              {view === "weather" ? <WeatherView /> : null}
              {view === "timeline" ? <TimelineView /> : null}
              {view === "space" ? <SpaceView onNavigate={(target) => setView(target as DeskView)} /> : null}
              {view === "assistant" ? <AssistantModule /> : null}
              {view === "devices" ? <DevicesModule /> : null}
              {view === "settings" ? <SettingsModule onSignOut={handleSignOut} /> : null}
            </div>
          </div>
        </div>
      </div>

      {/* search overlay */}
      {searchOpen ? (
        <div
          className="absolute inset-0 z-50 flex justify-center bg-navy-950/35 p-4 pt-[9vh] backdrop-blur-[3px]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="h-fit w-full max-w-2xl animate-scale-in overflow-hidden rounded-2xl border border-line bg-white shadow-float"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Search size={16} className="text-brand-500" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("searchHint")}
                className="h-7 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-faint"
              />
              {searching ? <Loader2 size={14} className="animate-spin text-faint" /> : null}
              <button
                onClick={() => setSearchOpen(false)}
                className="rounded-md border border-line px-1.5 py-0.5 text-[10px] text-muted"
              >
                ESC
              </button>
            </div>
            <div className="thin-scroll max-h-[52vh] overflow-y-auto p-3">
              {query.trim().length < 2 ? (
                <div className="p-1">
                  <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-faint">{t("quickNav")}</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {DESK_NAV.map((item) => (
                      <button
                        key={item.key}
                        onClick={() => { setView(item.key); setSearchOpen(false); setQuery(""); }}
                        className="flex items-center gap-2 rounded-lg border border-line bg-canvas/60 px-2.5 py-2 text-[12px] text-ink-soft transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600"
                      >
                        <item.icon size={14} /> {t(item.label)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : resultCount === 0 && !searching ? (
                <p className="px-2 py-8 text-center text-[12.5px] text-muted">{t("noResults")}</p>
              ) : (
                <div className="space-y-3">
                  {results?.notes.length ? (
                    <ResultGroup title={t("notesResults")} icon={<NotebookPen size={12} />}>
                      {results.notes.map((note) => (
                        <button
                          key={note.id}
                          onClick={() => { setView("notes"); setSearchOpen(false); setQuery(""); }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start transition hover:bg-canvas"
                        >
                          <span className="grid size-7 place-items-center rounded-md bg-brand-50 text-brand-600"><NotebookPen size={13} /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] font-medium text-ink">{note.title}</span>
                            <span className="block truncate text-[10.5px] text-muted">{note.body.slice(0, 70)}</span>
                          </span>
                          <Pill tone="blue">{note.tag}</Pill>
                        </button>
                      ))}
                    </ResultGroup>
                  ) : null}
                  {results?.files.length ? (
                    <ResultGroup title={t("filesResults")} icon={<Files size={12} />}>
                      {results.files.map((file) => (
                        <button
                          key={file.id}
                          onClick={() => { setView("files"); setSearchOpen(false); setQuery(""); }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start transition hover:bg-canvas"
                        >
                          <span className="grid size-7 place-items-center rounded-md bg-violet-50 text-violet-600"><Files size={13} /></span>
                          <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{file.name}</span>
                          <span className="text-[10px] text-faint">{file.folder}</span>
                        </button>
                      ))}
                    </ResultGroup>
                  ) : null}
                  {results?.events.length ? (
                    <ResultGroup title={t("eventsResults")} icon={<CalendarClock size={12} />}>
                      {results.events.map((event) => (
                        <button
                          key={event.id}
                          onClick={() => { setView("calendar"); setSearchOpen(false); setQuery(""); }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start transition hover:bg-canvas"
                        >
                          <span className="grid size-7 place-items-center rounded-md bg-mint-50 text-mint-500"><CalendarClock size={13} /></span>
                          <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{event.title}</span>
                          <span className="text-[10px] text-faint">
                            {formatDate(event.startsAt, locale)} · {formatTime(event.startsAt, locale)}
                          </span>
                        </button>
                      ))}
                    </ResultGroup>
                  ) : null}
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-line bg-canvas/60 px-4 py-2 text-[10px] text-faint">
              <span>{searching ? t("loading") : `${resultCount} ${t("results")}`}</span>
              <span className="inline-flex items-center gap-1.5"><Command size={10} /> K · ORBIT {t("search")}</span>
            </div>
          </div>
        </div>
      ) : null}

      {/* profile popover */}
      {profileOpen ? (
        <>
          <div className="absolute inset-0 z-30" onClick={() => setProfileOpen(false)} />
          <div className="absolute bottom-4 start-2.5 z-40 w-[268px] animate-scale-in rounded-2xl border border-line bg-white p-3 shadow-float xl:bottom-[86px] xl:start-3">
            <div className="flex items-center gap-2.5 rounded-xl bg-canvas/70 p-2.5">
              <Avatar name={workspace.user.name} size={36} status />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-ink">{workspace.user.name}</p>
                <p className="truncate text-[10.5px] text-muted">{workspace.user.email}</p>
              </div>
            </div>
            <div className="mt-2.5 rounded-xl border border-line p-2.5">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-faint">
                <Languages size={11} /> {t("language")}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-canvas p-1">
                {(["en", "fa"] as const).map((code) => (
                  <button
                    key={code}
                    onClick={() => setLocale(code)}
                    className={cn(
                      "rounded-md py-1 text-[11px] font-medium transition",
                      locale === code ? "bg-white text-brand-600 shadow-sm" : "text-muted hover:text-ink",
                    )}
                  >
                    {code === "en" ? "English" : "فارسی"}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2 space-y-0.5">
              <PopoverRow icon={<UserRound size={13} />} label={t("profile")} onClick={() => { setProfileOpen(false); setView("settings"); }} />
              <PopoverRow icon={<Settings size={13} />} label={t("navSettings")} onClick={() => { setProfileOpen(false); setView("settings"); }} />
              <PopoverRow icon={<LogOut size={13} />} label={t("signOut")} onClick={handleSignOut} danger />
            </div>
          </div>
        </>
      ) : null}

      {pending ? (
        <div className="pointer-events-none absolute end-4 top-12 z-40 inline-flex items-center gap-1.5 rounded-full bg-navy-900/90 px-2.5 py-1 text-[10px] font-medium text-white shadow-float">
          <Loader2 size={11} className="animate-spin" /> {t("minimizing")}
        </div>
      ) : null}

      {toast ? (
        <button
          onClick={() => notify("")}
          className="absolute bottom-5 start-1/2 z-50 -translate-x-1/2 animate-fade-up rounded-full bg-navy-900 px-4 py-2 text-[11.5px] font-medium text-white shadow-float"
        >
          {toast}
        </button>
      ) : null}
    </div>
  );
}

function NavButton({
  active,
  label,
  icon,
  badge,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cn(
        "group relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[12.5px] transition-all",
        active
          ? "bg-brand-50 font-semibold text-brand-600 shadow-[inset_0_0_0_1px_rgba(59,109,246,0.12)]"
          : "text-ink-soft hover:bg-canvas hover:text-ink",
      )}
    >
      <span className={cn("shrink-0 transition", active ? "text-brand-600" : "text-muted group-hover:text-ink")}>{icon}</span>
      <span className="hidden flex-1 truncate text-start xl:block">{label}</span>
      {active ? (
        <span className="absolute -start-2.5 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-e-full bg-brand-500" />
      ) : null}
      {badge ? (
        <span className={cn("hidden rounded-full px-1.5 py-0.5 text-[9.5px] xl:block", active ? "bg-white text-brand-600" : "bg-canvas text-muted")}>
          {badge}
        </span>
      ) : null}
    </button>
  );
}

function NotificationsPanel({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (view: DeskView) => void;
}) {
  const { workspace, t, locale, run } = useOrbit();
  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} />
      <div className="absolute end-0 top-11 z-40 w-[340px] animate-scale-in overflow-hidden rounded-2xl border border-line bg-white shadow-float">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-[12.5px] font-semibold text-ink">{t("navNotifications")}</p>
          <button onClick={() => void run("markAllRead")} className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand-600 hover:underline">
            <CheckCircle2 size={11} /> {t("markAllRead")}
          </button>
        </div>
        <div className="thin-scroll max-h-[340px] overflow-y-auto">
          {workspace.notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-[12px] text-muted">{t("notificationsEmpty")}</p>
          ) : (
            workspace.notifications.map((notification) => (
              <button
                key={notification.id}
                onClick={() => { void run("markRead", { id: notification.id }); onNavigate("assistant"); }}
                className={cn(
                  "flex w-full items-start gap-2.5 border-b border-line-soft px-4 py-3 text-start transition hover:bg-canvas",
                  !notification.read && "bg-brand-50/40",
                )}
              >
                <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", notification.read ? "bg-line" : "bg-brand-500")} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-medium text-ink">{notification.title}</span>
                  <span className="mt-0.5 block text-[10.5px] leading-snug text-muted">{notification.body}</span>
                  <span className="mt-1 block text-[9.5px] text-faint">{relativeTime(notification.createdAt, locale)}</span>
                </span>
              </button>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
          <span className="text-[10px] text-faint">{formatDate(new Date().toISOString(), locale, { weekday: "short", month: "short", day: "numeric" })}</span>
          <button onClick={() => onNavigate("settings")} className="inline-flex items-center gap-1 text-[10.5px] font-medium text-ink-soft hover:text-brand-600">
            {t("preferences")} <ArrowRight size={11} className="rtl:rotate-180" />
          </button>
        </div>
      </div>
    </>
  );
}

function PopoverRow({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] transition",
        danger ? "text-rose-500 hover:bg-rose-50" : "text-ink-soft hover:bg-canvas hover:text-ink",
      )}
    >
      {icon} {label}
    </button>
  );
}

function ResultGroup({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 flex items-center gap-1.5 px-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-faint">
        {icon} {title}
      </p>
      {children}
    </div>
  );
}
