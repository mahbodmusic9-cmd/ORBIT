"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryFull,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Database,
  FileArchive,
  FileAudio,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files as FilesIcon,
  Folder,
  Globe2,
  HardDrive,
  Laptop,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  MonitorSmartphone,
  Moon,
  NotebookPen,
  Palette,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserRound,
  Wallet,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { OrbitMark } from "@/components/brand";
import { useClock, useOrbit } from "@/components/orbit-provider";
import {
  AreaChart,
  Avatar,
  Button,
  Donut,
  Field,
  Modal,
  Pill,
  Progress,
  Toggle,
  cn,
  inputClass,
} from "@/components/ui";
import {
  formatDate,
  formatMoney,
  formatTime,
  greetingKey,
  intlLocale,
  localizeDigits,
  relativeTime,
} from "@/lib/i18n";
import { dashboardTasks, upcomingEvents } from "@/lib/metrics";
import { useWeather } from "@/components/modules/market-weather";
import { cityByKey } from "@/lib/iran";
import { IRAN_CITIES } from "@/lib/iran";
import type { FileKind } from "@/lib/types";
import type { AndroidScreen } from "./nav";

const FILE_ICONS: Record<FileKind, typeof FileText> = {
  folder: Folder,
  doc: FileText,
  pdf: FileText,
  image: FileImage,
  video: FileImage,
  audio: FileAudio,
  archive: FileArchive,
  sheet: FileSpreadsheet,
  design: Sparkles,
  code: FileCode2,
};

const CATEGORIES = ["Software", "Housing", "Dining", "Groceries", "Transport", "Electronics", "Learning", "Health", "Travel", "Salary", "Freelance"];

function MobileHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-line bg-white/92 px-3.5 py-2.5 backdrop-blur">
      {onBack ? (
        <button onClick={onBack} aria-label="Back" className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-soft">
          <ChevronLeft size={16} className="rtl:rotate-180" />
        </button>
      ) : null}
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-[14.5px] font-semibold leading-tight tracking-[-0.01em] text-ink">{title}</h2>
        {subtitle ? <p className="truncate text-[10px] text-muted">{subtitle}</p> : null}
      </div>
      {right}
    </div>
  );
}

function Fab({ onClick, label, icon }: { onClick: () => void; label: string; icon?: React.ReactNode }) {
  return (
    <div className="pointer-events-none sticky bottom-3 z-10 mt-3 flex justify-end">
      <button
        onClick={onClick}
        aria-label={label}
        className="pointer-events-auto inline-flex h-11 items-center gap-1.5 rounded-full bg-gradient-to-br from-brand-500 to-brand-600 px-3.5 text-[12px] font-semibold text-white shadow-[0_12px_24px_-8px_rgba(43,95,224,0.8)] transition active:scale-95"
      >
        {icon ?? <Plus size={16} />} {label}
      </button>
    </div>
  );
}

/* ------------------------------ DASHBOARD ------------------------------ */

export function AndroidDashboard({ onNavigate }: { onNavigate: (screen: AndroidScreen) => void }) {
  const { workspace, t, locale, metrics, run, setLocale, pending } = useOrbit();
  const now = useClock();
  const { data: weather } = useWeather(workspace.prefs.city);
  const weatherCity = cityByKey(workspace.prefs.city);
  const tasks = dashboardTasks(workspace);
  const events = upcomingEvents(workspace, 2);
  const greeting = now ? t(greetingKey(now)) : t("welcomeBack");
  const clockTime = now
    ? new Intl.DateTimeFormat(intlLocale(locale), { hour: "2-digit", minute: "2-digit", hour12: false }).format(now)
    : "--:--";
  const dateLabel = now
    ? new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short", month: "short", day: "numeric" }).format(now)
    : "";

  const quickActions: Array<{ label: string; icon: typeof NotebookPen; screen: AndroidScreen; tint: string }> = [
    { label: t("navNotes"), icon: NotebookPen, screen: "notes", tint: "bg-brand-50 text-brand-600" },
    { label: t("navFiles"), icon: FilesIcon, screen: "files", tint: "bg-violet-50 text-violet-600" },
    { label: t("navCalendar"), icon: CalendarDays, screen: "calendar", tint: "bg-mint-50 text-mint-500" },
    { label: t("navFinance"), icon: Wallet, screen: "finance", tint: "bg-rose-50 text-rose-500" },
    { label: t("navDevices"), icon: MonitorSmartphone, screen: "devices", tint: "bg-amber-50 text-amber-500" },
    { label: t("navSettings"), icon: Settings, screen: "settings", tint: "bg-canvas text-ink-soft" },
  ];

  return (
    <div className="pb-4">
      <div className="relative overflow-hidden rounded-b-[26px] bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-4 pb-14 pt-3.5 text-white">
        <div className="pointer-events-none absolute -end-14 -top-16 size-52 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 start-1/4 size-40 rounded-full bg-violet-500/25 blur-3xl" />
        <svg viewBox="0 0 320 320" className="pointer-events-none absolute -end-16 top-2 size-[280px] opacity-40" fill="none" aria-hidden="true">
          <circle cx="160" cy="160" r="120" stroke="rgba(255,255,255,0.1)" strokeDasharray="2 8" />
          <ellipse cx="160" cy="160" rx="146" ry="48" transform="rotate(-24 160 160)" stroke="rgba(150,170,255,0.35)" />
        </svg>
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-[0.16em] text-white/45">{dateLabel} · {clockTime}</p>
            <h2 className="mt-1 text-[20px] font-semibold leading-tight tracking-[-0.02em]">
              {greeting}, {workspace.user.name.split(" ")[0]}
            </h2>
            <p className="mt-0.5 text-[10.5px] text-white/50">{locale === "fa" ? "همه‌چیز همگام است." : "Everything is in sync."}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => onNavigate("search")} aria-label={t("search")} className="grid size-8 place-items-center rounded-xl border border-white/12 bg-white/8 backdrop-blur">
              <Search size={14} />
            </button>
            <button onClick={() => onNavigate("notifications")} aria-label={t("navNotifications")} className="relative grid size-8 place-items-center rounded-xl border border-white/12 bg-white/8 backdrop-blur">
              <Bell size={14} />
              {metrics.unread > 0 ? <span className="absolute -end-0.5 -top-0.5 grid size-3.5 place-items-center rounded-full bg-rose-500 text-[8px] font-semibold text-white ring-2 ring-navy-900">{localizeDigits(metrics.unread, locale)}</span> : null}
            </button>
            <button onClick={() => onNavigate("profile")} aria-label={t("profile")}>
              <Avatar name={workspace.user.name} size={32} status />
            </button>
          </div>
        </div>

        <div className="relative mt-3.5 flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/12 bg-white/8 px-2.5 py-2 backdrop-blur">
            <Sun size={16} className="text-amber-300" />
            <div>
              <p className="text-[12px] font-semibold leading-none">{weather && !weather.unavailable ? `${localizeDigits(weather.current.tempC, locale)}°C` : "—"}</p>
              <p className="mt-0.5 text-[9px] text-white/55">
                {weather ? (locale === "fa" ? weather.current.conditionFa : weather.current.conditionEn) : t("loading")}
              </p>
            </div>
            <div className="ms-auto text-end">
              <p className="text-[9px] text-white/45">{locale === "fa" ? weatherCity.fa : weatherCity.en}</p>
              <p className="text-[9px] text-white/65">{weather ? localizeDigits(weather.current.humidity, locale) : "—"}% {t("humidity")}</p>
            </div>
          </div>
          <button
            onClick={() => setLocale(locale === "en" ? "fa" : "en")}
            className="grid h-[38px] w-[42px] place-items-center rounded-xl border border-white/12 bg-white/8 text-[10px] font-medium backdrop-blur"
          >
            <Globe2 size={12} className="mb-0.5" />
            {locale === "en" ? "فا" : "EN"}
          </button>
        </div>
      </div>

      <div className="relative -mt-10 space-y-3 px-3.5">
        <button
          onClick={() => onNavigate("assistant")}
          className="flex w-full items-center gap-2.5 rounded-2xl border border-line bg-white p-3 text-start shadow-[0_16px_32px_-20px_rgba(13,24,48,0.45)]"
        >
          <span className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white">
            <Sparkles size={16} />
            <span className="absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-white bg-mint-500" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11.5px] font-semibold text-ink">{t("aiTitle")}</span>
            <span className="block truncate text-[10px] text-muted">{t("aiCardLine")}</span>
          </span>
          <ArrowRight size={15} className="text-brand-500 rtl:rotate-180" />
        </button>

        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5">
          {quickActions.map((action) => (
            <button
              key={action.screen}
              onClick={() => onNavigate(action.screen)}
              className="flex w-[58px] shrink-0 flex-col items-center gap-1 rounded-xl"
            >
              <span className={cn("grid size-10 place-items-center rounded-[13px]", action.tint)}>
                <action.icon size={17} />
              </span>
              <span className="w-full truncate text-center text-[8.5px] text-ink-soft">{action.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button onClick={() => onNavigate("files")} className="rounded-2xl border border-line bg-white p-3 text-start">
            <div className="flex items-center justify-between">
              <span className="grid size-7 place-items-center rounded-lg bg-violet-50 text-violet-600"><HardDrive size={13} /></span>
              <span className="text-[9px] text-faint">{localizeDigits(metrics.storagePct, locale)}%</span>
            </div>
            <p className="mt-2 text-[9.5px] text-muted">{t("storage")}</p>
            <p className="text-[14px] font-semibold tabular text-ink">{localizeDigits(metrics.storageUsedGb, locale)} GB</p>
            <Progress value={metrics.storagePct} tone="violet" height="h-1" className="mt-1.5" />
          </button>
          <button onClick={() => onNavigate("finance")} className="rounded-2xl border border-line bg-white p-3 text-start">
            <div className="flex items-center justify-between">
              <span className="grid size-7 place-items-center rounded-lg bg-rose-50 text-rose-500"><Wallet size={13} /></span>
              <span className={cn("inline-flex items-center gap-0.5 text-[9px]", metrics.spentDelta > 0 ? "text-rose-500" : "text-mint-500")}>
                {metrics.spentDelta > 0 ? <TrendingUp size={9} /> : <TrendingDown size={9} />}{localizeDigits(Math.abs(metrics.spentDelta), locale)}%
              </span>
            </div>
            <p className="mt-2 text-[9.5px] text-muted">{t("monthlyExpenses")}</p>
            <p className="text-[14px] font-semibold tabular text-ink">{formatMoney(metrics.spentThisMonth, locale, true)}</p>
            <Progress value={metrics.budgetUsed} tone="amber" height="h-1" className="mt-1.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-line bg-white p-3.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12px] font-semibold text-ink">{t("dailyTasks")}</p>
              <p className="text-[9.5px] text-muted">{localizeDigits(metrics.tasksDoneToday, locale)} / {localizeDigits(metrics.tasksToday, locale)} · {t("today")}</p>
            </div>
            <button onClick={() => onNavigate("calendar")} className="inline-flex items-center gap-0.5 text-[10px] font-medium text-brand-600">
              {t("seeAll")} <ChevronRight size={11} className="rtl:rotate-180" />
            </button>
          </div>
          <div className="mt-2.5 space-y-1">
            {tasks.slice(0, 4).map((task) => (
              <button
                key={task.id}
                onClick={() => void run("toggleTask", { id: task.id })}
                disabled={pending}
                className="flex w-full items-center gap-2 rounded-xl px-1 py-1.5 text-start transition active:bg-canvas"
              >
                <span className={cn("grid size-[19px] shrink-0 place-items-center rounded-[6px] border transition", task.done ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white text-transparent")}>
                  <Check size={11} strokeWidth={3} />
                </span>
                <span className={cn("min-w-0 flex-1 truncate text-[11.5px]", task.done ? "text-faint line-through" : "text-ink")}>{task.title}</span>
                <span className="text-[9px] text-faint">{formatTime(task.startsAt, locale)}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Progress value={metrics.taskProgress} tone="blue" height="h-1" className="flex-1" />
            <span className="text-[9px] tabular text-muted">{localizeDigits(metrics.taskProgress, locale)}%</span>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold text-ink">{t("upcomingEvents")}</p>
            <button onClick={() => onNavigate("calendar")} className="text-[10px] font-medium text-brand-600">{t("seeAll")}</button>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {events.map((event) => (
              <div key={event.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas/40 p-2">
                <div className={cn("grid w-9 shrink-0 place-items-center rounded-lg py-1", event.kind === "focus" ? "bg-violet-50 text-violet-600" : event.kind === "travel" ? "bg-amber-50 text-amber-500" : "bg-brand-50 text-brand-600")}>
                  <span className="text-[8px] uppercase">{formatDate(event.startsAt, locale, { weekday: "short" })}</span>
                  <span className="text-[11.5px] font-semibold leading-tight tabular">{formatDate(event.startsAt, locale, { day: "numeric" })}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium text-ink">{event.title}</p>
                  <p className="truncate text-[9px] text-muted">{formatTime(event.startsAt, locale)}{event.location ? ` · ${event.location}` : ""}</p>
                </div>
                <Clock size={12} className="text-faint" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-semibold text-ink">{t("recentNotes")}</p>
            <button onClick={() => onNavigate("notes")} className="text-[10px] font-medium text-brand-600">{t("seeAll")}</button>
          </div>
          <div className="mt-2.5 space-y-2">
            {workspace.notes.slice(0, 2).map((note) => (
              <button key={note.id} onClick={() => onNavigate("notes")} className="flex w-full items-start gap-2.5 rounded-xl border border-line p-2.5 text-start">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><NotebookPen size={13} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-medium text-ink">{note.title}</span>
                  <span className="mt-0.5 block truncate text-[9.5px] text-muted">{note.body}</span>
                  <span className="mt-1 block text-[8.5px] text-faint">{relativeTime(note.updatedAt, locale)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <p className="pb-1 text-center text-[8.5px] text-faint">ORBIT 3.0.4 · {workspace.user.plan} · {localizeDigits(workspace.devices.length, locale)} {t("navDevices").toLowerCase()} {t("connected")}</p>
      </div>
    </div>
  );
}

/* -------------------------------- NOTES -------------------------------- */

export function AndroidNotes({ onBack }: { onBack: () => void }) {
  const { workspace, t, locale, run, pending } = useOrbit();
  const [tag, setTag] = useState("All");
  const [draft, setDraft] = useState<{ id?: string; title: string; body: string; tag: string } | null>(null);

  const notes = workspace.notes.filter((note) => tag === "All" || note.tag === tag);
  const tags = ["All", ...new Set(workspace.notes.map((note) => note.tag))];

  return (
    <div className="min-h-full pb-4">
      <MobileHeader
        title={t("navNotes")}
        subtitle={`${localizeDigits(workspace.notes.length, locale)} ${t("notesCount")}`}
        onBack={onBack}
        right={<button onClick={() => setDraft({ title: "", body: "", tag: "Personal" })} aria-label={t("newNote")} className="grid size-8 place-items-center rounded-xl bg-brand-500 text-white"><Plus size={16} /></button>}
      />
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3.5 py-2.5">
        {tags.map((item) => (
          <button
            key={item}
            onClick={() => setTag(item)}
            className={cn("shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium", tag === item ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-muted")}
          >
            {item === "All" ? t("all") : item}
          </button>
        ))}
      </div>
      <div className="space-y-2 px-3.5">
        {notes.map((note) => (
          <button
            key={note.id}
            onClick={() => setDraft({ id: note.id, title: note.title, body: note.body, tag: note.tag })}
            className="w-full rounded-2xl border border-line bg-white p-3 text-start transition active:scale-[0.995]"
          >
            <div className="flex items-center justify-between">
              <Pill tone={note.tag === "Design" ? "violet" : note.tag === "Finance" ? "amber" : "blue"}>{note.tag}</Pill>
              <div className="flex items-center gap-1.5">
                {note.pinned ? <Pin size={11} className="fill-brand-500 text-brand-500" /> : null}
                <span className="text-[8.5px] text-faint">{relativeTime(note.updatedAt, locale)}</span>
              </div>
            </div>
            <p className="mt-1.5 text-[12.5px] font-semibold text-ink">{note.title}</p>
            <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-muted">{note.body}</p>
            <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-1.5">
              <span className="inline-flex items-center gap-1 text-[8.5px] text-faint"><Clock size={9} /> {formatDate(note.updatedAt, locale)}</span>
              <span className="inline-flex items-center gap-1 text-[9px] text-brand-600">{t("editNote")} <ArrowRight size={9} className="rtl:rotate-180" /></span>
            </div>
          </button>
        ))}
      </div>
      <Fab onClick={() => setDraft({ title: "", body: "", tag: "Personal" })} label={t("newNote")} />

      <Modal
        variant="frame"
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title={draft?.id ? t("editNote") : t("newNote")}
        footer={
          <>
            {draft?.id ? (
              <Button variant="ghost" size="sm" className="me-auto text-rose-500" onClick={() => { void run("deleteNote", { id: draft.id }); setDraft(null); }}>
                <Trash2 size={12} />
              </Button>
            ) : null}
            <Button variant="ghost" size="sm" onClick={() => setDraft(null)}>{t("cancel")}</Button>
            <Button
              size="sm"
              disabled={pending}
              onClick={async () => {
                if (!draft) return;
                if (draft.id) await run("updateNote", { id: draft.id, title: draft.title, body: draft.body, tag: draft.tag });
                else await run("createNote", { title: draft.title, body: draft.body, tag: draft.tag });
                setDraft(null);
              }}
            >
              {t("save")}
            </Button>
          </>
        }
      >
        <Field label={t("noteTitlePlaceholder")}>
          <input autoFocus value={draft?.title ?? ""} onChange={(event) => setDraft((prev) => (prev ? { ...prev, title: event.target.value } : prev))} className={inputClass} />
        </Field>
        <div className="flex flex-wrap gap-1">
          {["Design", "Work", "Personal", "Finance", "AI"].map((item) => (
            <button
              key={item}
              onClick={() => setDraft((prev) => (prev ? { ...prev, tag: item } : prev))}
              className={cn("rounded-full border px-2 py-0.5 text-[10px]", draft?.tag === item ? "border-brand-300 bg-brand-50 text-brand-600" : "border-line text-muted")}
            >
              {item}
            </button>
          ))}
        </div>
        <Field label={t("noteBodyPlaceholder")}>
          <textarea rows={6} value={draft?.body ?? ""} onChange={(event) => setDraft((prev) => (prev ? { ...prev, body: event.target.value } : prev))} className={cn(inputClass, "resize-none")} />
        </Field>
      </Modal>
    </div>
  );
}

/* -------------------------------- FILES -------------------------------- */

export function AndroidFiles({ onBack }: { onBack: () => void }) {
  const { workspace, t, locale, metrics, run } = useOrbit();
  const [folder, setFolder] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");

  const folders = ["All", ...new Set(workspace.files.map((file) => file.folder))];
  const files = workspace.files.filter((file) => folder === "All" || file.folder === folder);

  return (
    <div className="min-h-full pb-4">
      <MobileHeader
        title={t("navFiles")}
        subtitle={`${localizeDigits(metrics.storageUsedGb, locale)} / ${localizeDigits(metrics.storageTotalGb, locale)} GB`}
        onBack={onBack}
        right={<button onClick={() => setModalOpen(true)} aria-label={t("newFolder")} className="grid size-8 place-items-center rounded-xl border border-line bg-white text-ink-soft"><Plus size={15} /></button>}
      />
      <div className="px-3.5 pt-3">
        <div className="rounded-2xl border border-line bg-white p-3">
          <div className="flex items-center gap-3">
            <Donut value={metrics.storagePct} size={54} stroke={6} tone="blue">
              <span className="text-[10px] font-semibold tabular text-ink">{localizeDigits(metrics.storagePct, locale)}%</span>
            </Donut>
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold text-ink">{t("cloudStorage")}</p>
              <p className="text-[9.5px] text-muted">{localizeDigits(metrics.storageTotalGb - metrics.storageUsedGb, locale)} GB {t("free")} · ORBIT Cloud</p>
              <Progress value={metrics.storagePct} className="mt-1.5" height="h-1" />
            </div>
            <button onClick={() => void run("syncDevices")} aria-label={t("syncNow")} className="grid size-8 place-items-center rounded-lg bg-canvas text-ink-soft">
              <RefreshCw size={13} />
            </button>
          </div>
        </div>
      </div>
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3.5 py-2.5">
        {folders.map((item) => (
          <button
            key={item}
            onClick={() => setFolder(item)}
            className={cn("shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium", folder === item ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-muted")}
          >
            {item === "All" ? t("all") : item}
          </button>
        ))}
      </div>
      <div className="space-y-1.5 px-3.5">
        {files.map((file) => {
          const Icon = FILE_ICONS[file.kind] ?? FileText;
          return (
            <div key={file.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2.5">
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", file.kind === "folder" ? "bg-brand-50 text-brand-600" : file.kind === "image" ? "bg-violet-50 text-violet-600" : "bg-canvas text-ink-soft")}>
                <Icon size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-medium text-ink">{file.name}</p>
                <p className="text-[9px] text-faint">
                  {file.folder} · {localizeDigits(file.sizeMb, locale)} MB · {formatDate(file.updatedAt, locale)}
                </p>
              </div>
              <button onClick={() => void run("toggleStarFile", { id: file.id })} aria-label={t("starred")} className="grid size-7 place-items-center rounded-lg">
                <Star size={13} className={file.starred ? "fill-amber-400 text-amber-400" : "text-faint"} />
              </button>
            </div>
          );
        })}
      </div>
      <Fab onClick={() => setModalOpen(true)} label={t("newFolder")} />
      <Modal
        variant="frame"
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t("newFolder")}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>{t("cancel")}</Button>
            <Button
              size="sm"
              onClick={async () => {
                if (!name.trim()) return;
                await run("createFolder", { name, folder: folder === "All" ? "Documents" : folder });
                setName("");
                setModalOpen(false);
              }}
            >
              {t("save")}
            </Button>
          </>
        }
      >
        <Field label={t("name")}>
          <input autoFocus value={name} onChange={(event) => setName(event.target.value)} className={inputClass} placeholder="Research 2026" />
        </Field>
        <p className="rounded-lg bg-canvas/70 px-2.5 py-1.5 text-[10px] text-muted">{t("syncAcrossDevices")}</p>
      </Modal>
    </div>
  );
}

/* ------------------------------- CALENDAR ------------------------------- */

export function AndroidCalendar({ onBack }: { onBack: () => void }) {
  const { workspace, t, locale, run, pending } = useOrbit();
  const mondayFirst = workspace.prefs.weekStart !== "sun";
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState(today.toDateString());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState({ title: "", time: "10:00", kind: "meeting" });

  const monthLabel = new Intl.DateTimeFormat(intlLocale(locale), { month: "long", year: "numeric" }).format(new Date(cursor.year, cursor.month, 1));
  const weekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlLocale(locale), { weekday: "narrow" });
    const start = mondayFirst ? new Date(2024, 0, 1) : new Date(2023, 11, 31);
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)));
  }, [locale, mondayFirst]);

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const offset = mondayFirst ? (first.getDay() + 6) % 7 : first.getDay();
    const days = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const list: Array<Date | null> = [];
    for (let i = 0; i < offset; i += 1) list.push(null);
    for (let day = 1; day <= days; day += 1) list.push(new Date(cursor.year, cursor.month, day));
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [cursor, mondayFirst]);

  const byDay = useMemo(() => {
    const map = new Map<string, typeof workspace.events>();
    workspace.events.forEach((event) => {
      const key = new Date(event.startsAt).toDateString();
      map.set(key, [...(map.get(key) ?? []), event]);
    });
    return map;
  }, [workspace.events]);

  const dayEvents = byDay.get(selected) ?? [];
  const selectedDate = new Date(selected);

  const addEvent = async () => {
    if (!draft.title.trim()) return;
    const date = new Date(selectedDate);
    const [hours, minutes] = draft.time.split(":").map(Number);
    date.setHours(hours || 10, minutes || 0, 0, 0);
    await run("addEvent", { title: draft.title, kind: draft.kind, startsAt: date.toISOString() });
    setDraft({ title: "", time: "10:00", kind: "meeting" });
    setSheetOpen(false);
  };

  return (
    <div className="min-h-full pb-4">
      <MobileHeader
        title={t("navCalendar")}
        subtitle={monthLabel}
        onBack={onBack}
        right={
          <div className="flex items-center gap-1">
            <button onClick={() => { const prev = new Date(cursor.year, cursor.month - 1, 1); setCursor({ year: prev.getFullYear(), month: prev.getMonth() }); }} aria-label="Previous month" className="grid size-7 place-items-center rounded-lg border border-line text-muted">
              <ChevronLeft size={13} className="rtl:rotate-180" />
            </button>
            <button onClick={() => { const next = new Date(cursor.year, cursor.month + 1, 1); setCursor({ year: next.getFullYear(), month: next.getMonth() }); }} aria-label="Next month" className="grid size-7 place-items-center rounded-lg border border-line text-muted">
              <ChevronRight size={13} className="rtl:rotate-180" />
            </button>
          </div>
        }
      />
      <div className="px-3.5 pt-3">
        <div className="rounded-2xl border border-line bg-white p-2.5">
          <div className="grid grid-cols-7 gap-1 pb-1">
            {weekdays.map((day, index) => (
              <div key={`${day}-${index}`} className="text-center text-[8.5px] font-semibold uppercase text-faint">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((date, index) => {
              if (!date) return <div key={`blank-${index}`} className="h-8 rounded-lg bg-canvas/30" />;
              const key = date.toDateString();
              const count = (byDay.get(key) ?? []).length;
              const isToday = key === today.toDateString();
              const isSelected = key === selected;
              return (
                <button
                  key={key}
                  onClick={() => setSelected(key)}
                  className={cn(
                    "relative grid h-8 place-items-center rounded-lg text-[10.5px] tabular transition",
                    isSelected ? "bg-brand-500 font-semibold text-white" : isToday ? "bg-navy-900 font-semibold text-white" : "text-ink-soft hover:bg-canvas",
                  )}
                >
                  {localizeDigits(date.getDate(), locale)}
                  {count ? <span className={cn("absolute bottom-1 size-1 rounded-full", isSelected || isToday ? "bg-white/80" : count > 1 ? "bg-violet-500" : "bg-brand-500")} /> : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between px-3.5">
        <div>
          <p className="text-[12px] font-semibold text-ink">{t("agenda")}</p>
          <p className="text-[9.5px] text-muted">{formatDate(selectedDate.toISOString(), locale, { weekday: "long", month: "long", day: "numeric" })}</p>
        </div>
        <button onClick={() => setSheetOpen(true)} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-medium text-brand-600">
          <Plus size={11} /> {t("addEvent")}
        </button>
      </div>

      <div className="mt-2 space-y-1.5 px-3.5">
        {dayEvents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line py-4 text-center text-[10.5px] text-muted">{t("noEvents")}</p>
        ) : (
          dayEvents.map((event) => (
            <div key={event.id} className="flex items-start gap-2.5 rounded-xl border border-line bg-white p-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className={cn("size-1.5 rounded-full", event.type === "task" ? "bg-mint-500" : event.kind === "focus" ? "bg-violet-500" : "bg-brand-500")} />
                  <p className="truncate text-[11px] font-medium text-ink">{event.title}</p>
                </div>
                <p className="mt-0.5 flex items-center gap-2 text-[9px] text-muted">
                  <span className="inline-flex items-center gap-1"><Clock size={9} /> {formatTime(event.startsAt, locale)}</span>
                  {event.location ? <span className="inline-flex items-center gap-1 truncate"><MapPin size={9} /> {event.location}</span> : null}
                </p>
              </div>
              {event.type === "task" ? (
                <button onClick={() => void run("toggleTask", { id: event.id })} disabled={pending} aria-label={t("done")} className={cn("grid size-5 place-items-center rounded-md border", event.done ? "border-mint-500 bg-mint-500 text-white" : "border-line text-transparent")}>
                  <Check size={11} strokeWidth={3} />
                </button>
              ) : (
                <button onClick={() => void run("deleteEvent", { id: event.id })} aria-label={t("delete")} className="grid size-5 place-items-center rounded-md text-faint">
                  <Trash2 size={11} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      <div className="mt-3 px-3.5">
        <p className="mb-1.5 text-[11px] font-semibold text-ink">{t("todayFocus")}</p>
        <div className="space-y-1">
          {workspace.events.filter((event) => event.type === "task").slice(0, 3).map((task) => (
            <button key={task.id} onClick={() => void run("toggleTask", { id: task.id })} className="flex w-full items-center gap-2 rounded-xl border border-line bg-white p-2 text-start">
              <span className={cn("grid size-[17px] place-items-center rounded-[5px] border", task.done ? "border-brand-500 bg-brand-500 text-white" : "border-line text-transparent")}>
                <Check size={10} strokeWidth={3} />
              </span>
              <span className={cn("flex-1 truncate text-[10.5px]", task.done ? "text-faint line-through" : "text-ink")}>{task.title}</span>
              <span className="text-[8.5px] text-faint">{formatDate(task.startsAt, locale)}</span>
            </button>
          ))}
        </div>
      </div>

      <Modal
        variant="frame"
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={t("addEvent")}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setSheetOpen(false)}>{t("cancel")}</Button>
            <Button size="sm" onClick={() => void addEvent()}>{t("save")}</Button>
          </>
        }
      >
        <Field label={t("eventTitlePlaceholder")}>
          <input autoFocus value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t("today")}>
            <input type="time" value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} className={inputClass} />
          </Field>
          <Field label={t("category")}>
            <select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value })} className={inputClass}>
              <option value="meeting">{t("meeting")}</option>
              <option value="focus">{t("focusTime")}</option>
              <option value="personal">{t("personal")}</option>
              <option value="travel">{t("travel")}</option>
            </select>
          </Field>
        </div>
      </Modal>
    </div>
  );
}

/* -------------------------------- FINANCE -------------------------------- */

export function AndroidFinance({ onBack }: { onBack: () => void }) {
  const { workspace, t, locale, metrics, run } = useOrbit();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({ title: "", amount: "", category: "Software", direction: "out" });

  return (
    <div className="min-h-full pb-4">
      <MobileHeader title={t("navFinance")} subtitle={t("financeSubtitle")} onBack={onBack} right={<Pill tone="blue">{t("thisMonth")}</Pill>} />
      <div className="px-3.5 pt-3">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-3.5 text-white">
          <div className="pointer-events-none absolute -end-8 -top-10 size-32 rounded-full bg-brand-500/30 blur-2xl" />
          <p className="text-[9.5px] uppercase tracking-[0.14em] text-white/45">{t("balance")}</p>
          <p className="mt-1 text-[24px] font-semibold tracking-[-0.02em] tabular">{formatMoney(metrics.incomeThisMonth - metrics.spentThisMonth, locale)}</p>
          <div className="mt-2.5 flex gap-4 text-[9.5px]">
            <span className="inline-flex items-center gap-1 text-mint-300"><TrendingUp size={10} /> {t("income")} {formatMoney(metrics.incomeThisMonth, locale, true)}</span>
            <span className="inline-flex items-center gap-1 text-rose-300"><TrendingDown size={10} /> {t("expenses")} {formatMoney(metrics.spentThisMonth, locale, true)}</span>
          </div>
          <div className="mt-2.5 rounded-lg bg-white/10 p-2 backdrop-blur">
            <div className="flex items-center justify-between text-[9px] text-white/60">
              <span>{t("budget")}</span>
              <span>{localizeDigits(metrics.budgetUsed, locale)}% {t("ofBudget")}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-white/80" style={{ width: `${metrics.budgetUsed}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-white p-3" style={{ marginInline: "0.875rem" }}>
        <AreaChart
          data={metrics.series.map((point) => ({ label: point.label, income: point.income, spend: point.spend }))}
          locale={locale}
          formatValue={(value) => formatMoney(value * 100, locale, true)}
          height={132}
        />
      </div>

      <div className="mt-3 px-3.5">
        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="text-[11.5px] font-semibold text-ink">{t("spendingByCategory")}</p>
          <div className="mt-2 space-y-2">
            {metrics.categories.map((category) => (
              <div key={category.name}>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-ink-soft">{category.name}</span>
                  <span className="tabular text-muted">{formatMoney(Math.round(category.value * 100), locale, true)}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line-soft">
                  <div className="h-full rounded-full" style={{ width: `${category.share}%`, background: category.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 px-3.5">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-[11.5px] font-semibold text-ink">{t("transactions")}</p>
          <span className="text-[9px] text-faint">{localizeDigits(workspace.transactions.length, locale)} {t("results")}</span>
        </div>
        <div className="space-y-1.5">
          {workspace.transactions.slice(0, 8).map((tx) => (
            <div key={tx.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2.5">
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tx.direction === "in" ? "bg-mint-50 text-mint-500" : "bg-canvas text-muted")}>
                {tx.direction === "in" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-ink">{tx.title}</p>
                <p className="text-[9px] text-faint">{tx.category} · {formatDate(tx.occurredAt, locale, { month: "short", day: "numeric" })}</p>
              </div>
              <p className={cn("text-[11px] font-semibold tabular", tx.direction === "in" ? "text-mint-500" : "text-ink")}>
                {tx.direction === "in" ? "+" : "−"}{formatMoney(tx.amountCents, locale)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <Fab onClick={() => setModalOpen(true)} label={t("addTransaction")} />
      <Modal
        variant="frame"
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t("addTransaction")}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>{t("cancel")}</Button>
            <Button
              size="sm"
              onClick={async () => {
                if (!draft.title.trim() || !Number(draft.amount)) return;
                await run("addTransaction", { ...draft, amount: Number(draft.amount) });
                setDraft({ title: "", amount: "", category: "Software", direction: "out" });
                setModalOpen(false);
              }}
            >
              {t("save")}
            </Button>
          </>
        }
      >
        <Field label={t("description")}>
          <input autoFocus value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={`${t("amount")} (USD)`}>
            <input type="number" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} className={inputClass} placeholder="0.00" />
          </Field>
          <Field label={t("transactionType")}>
            <select value={draft.direction} onChange={(event) => setDraft({ ...draft, direction: event.target.value })} className={inputClass}>
              <option value="out">{t("outflow")}</option>
              <option value="in">{t("inflow")}</option>
            </select>
          </Field>
        </div>
        <Field label={t("category")}>
          <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className={inputClass}>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </Field>
      </Modal>
    </div>
  );
}

/* ------------------------------- ASSISTANT ------------------------------- */

export function AndroidAssistant({ onBack }: { onBack: () => void }) {
  const { workspace, t, locale, setWorkspace } = useOrbit();
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [optimistic, setOptimistic] = useState<string | null>(null);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || thinking) return;
    setDraft("");
    setOptimistic(message);
    setThinking(true);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = (await response.json()) as { ok: boolean; workspace?: typeof workspace };
      if (data.ok && data.workspace) setWorkspace(data.workspace);
    } catch {
      /* ignore */
    } finally {
      setThinking(false);
      setOptimistic(null);
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <MobileHeader
        title={t("aiTitle")}
        subtitle={`${localizeDigits(workspace.notes.length, locale)} ${t("navNotes").toLowerCase()} · ${localizeDigits(workspace.files.length, locale)} ${t("navFiles").toLowerCase()} · ${localizeDigits(workspace.devices.length, locale)} ${t("navDevices").toLowerCase()}`}
        onBack={onBack}
        right={<span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white"><OrbitMark size={17} variant="white" /></span>}
      />
      <div className="flex-1 space-y-2.5 bg-gradient-to-b from-white to-canvas/50 p-3.5">
        {workspace.messages.map((message) => (
          <div key={message.id} className={cn("flex gap-2", message.role === "user" ? "flex-row-reverse" : "")}>
            {message.role === "assistant" ? (
              <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-navy-900 text-white"><OrbitMark size={13} variant="white" /></span>
            ) : (
              <Avatar name={workspace.user.name} size={24} />
            )}
            <div className={cn("max-w-[82%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed", message.role === "user" ? "rounded-te-md bg-navy-900 text-white" : "rounded-ts-md border border-line bg-white text-ink-soft")}>
              <p className="whitespace-pre-line">{message.content}</p>
              <p className={cn("mt-1 text-[8px]", message.role === "user" ? "text-white/40" : "text-faint")}>{relativeTime(message.createdAt, locale)}</p>
            </div>
          </div>
        ))}
        {optimistic ? (
          <div className="flex flex-row-reverse gap-2">
            <Avatar name={workspace.user.name} size={24} />
            <div className="max-w-[82%] rounded-2xl rounded-te-md bg-navy-900 px-3 py-2 text-[11px] leading-relaxed text-white opacity-70">{optimistic}</div>
          </div>
        ) : null}
        {thinking ? (
          <div className="flex gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-navy-900 text-white"><OrbitMark size={13} variant="white" /></span>
            <div className="flex items-center gap-1.5 rounded-2xl border border-line bg-white px-3 py-2">
              {[0, 1, 2].map((dot) => <span key={dot} className="size-1.5 animate-bounce rounded-full bg-brand-400" style={{ animationDelay: `${dot * 120}ms` }} />)}
              <span className="text-[9.5px] text-muted">{t("thinking")}</span>
            </div>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {[t("suggestion1"), t("suggestion2"), t("suggestion3")].map((suggestion) => (
            <button key={suggestion} onClick={() => void send(suggestion)} className="rounded-full border border-line bg-white px-2.5 py-1 text-[9.5px] text-ink-soft">
              {suggestion}
            </button>
          ))}
        </div>
      </div>
      <div className="sticky bottom-0 border-t border-line bg-white/95 p-3 backdrop-blur">
        <form
          onSubmit={(event) => { event.preventDefault(); void send(draft); }}
          className="flex items-center gap-2 rounded-xl border border-line bg-canvas/60 p-1.5 ps-2.5"
        >
          <Sparkles size={13} className="text-violet-500" />
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t("askAnything")} className="h-7 min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:text-faint" />
          <button type="submit" disabled={thinking || !draft.trim()} className="grid size-7 place-items-center rounded-lg bg-brand-500 text-white disabled:opacity-50">
            {thinking ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
          </button>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------- DEVICES -------------------------------- */

export function AndroidDevices({ onBack }: { onBack: () => void }) {
  const { workspace, t, locale, metrics, run, pending } = useOrbit();
  return (
    <div className="min-h-full pb-4">
      <MobileHeader
        title={t("navDevices")}
        subtitle={`${localizeDigits(metrics.onlineDevices, locale)} / ${localizeDigits(workspace.devices.length, locale)} ${t("online")}`}
        onBack={onBack}
        right={
          <button onClick={() => void run("syncDevices")} aria-label={t("syncNow")} className="grid size-8 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <RefreshCw size={14} className={pending ? "animate-spin" : ""} />
          </button>
        }
      />
      <div className="space-y-2.5 p-3.5">
        <div className="flex items-center justify-between rounded-2xl border border-line bg-white p-3">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-mint-50 text-mint-500"><Wifi size={16} /></span>
            <div>
              <p className="text-[11.5px] font-semibold text-ink">{t("crossDeviceSync")}</p>
              <p className="text-[9.5px] text-muted">{t("syncComplete")}</p>
            </div>
          </div>
          <Toggle checked={workspace.prefs.sync} onChange={(value) => void run("updatePrefs", { sync: value })} label={t("crossDeviceSync")} />
        </div>

        {workspace.devices.map((device) => (
          <div key={device.id} className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className={cn("flex items-center gap-2.5 px-3 py-2.5 text-white", device.platform === "windows" ? "bg-gradient-to-br from-navy-900 to-navy-700" : "bg-gradient-to-br from-brand-600 to-violet-600")}>
              <span className="grid size-8 place-items-center rounded-lg bg-white/15">
                {device.platform === "windows" ? <Laptop size={15} /> : <Smartphone size={15} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-semibold">{device.name}</p>
                <p className="truncate text-[9px] text-white/60">{device.os}</p>
              </div>
              {device.isCurrent ? <Pill tone="dark">{t("currentDevice")}</Pill> : null}
            </div>
            <div className="space-y-2 p-3">
              <div className="flex items-center justify-between text-[10px]">
                <span className="inline-flex items-center gap-1 text-muted">
                  {device.status === "online" ? <Wifi size={11} className="text-mint-500" /> : <WifiOff size={11} className="text-amber-500" />}
                  {t(device.status === "online" ? "online" : device.status === "idle" ? "idle" : "offline")}
                </span>
                <span className="inline-flex items-center gap-1 tabular text-ink-soft"><BatteryFull size={12} className={device.battery < 30 ? "text-rose-500" : "text-mint-500"} /> {localizeDigits(device.battery, locale)}%</span>
              </div>
              <div>
                <div className="flex items-center justify-between text-[9px] text-faint">
                  <span>{t("deviceStorage")}</span>
                  <span className="tabular">{localizeDigits(device.storageUsedGb, locale)} / {localizeDigits(device.storageTotalGb, locale)} GB</span>
                </div>
                <Progress value={(device.storageUsedGb / device.storageTotalGb) * 100} tone={device.platform === "windows" ? "blue" : "violet"} height="h-1" className="mt-1" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-canvas/70 px-2 py-1.5 text-[9px]">
                <span className="text-faint">{t("lastSync")}</span>
                <span className="text-ink-soft">{relativeTime(device.lastSyncAt, locale)}</span>
              </div>
            </div>
          </div>
        ))}

        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="text-[11.5px] font-semibold text-ink">{t("recentActivity")}</p>
          <div className="mt-2 space-y-2">
            {workspace.activities.slice(0, 3).map((activity) => (
              <div key={activity.id} className="flex items-start gap-2">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint-50 text-mint-500"><Check size={10} /></span>
                <div className="min-w-0">
                  <p className="truncate text-[10px] text-ink-soft">{activity.title}</p>
                  <p className="text-[8.5px] text-faint">{relativeTime(activity.createdAt, locale)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- NOTIFICATIONS ----------------------------- */

export function AndroidNotifications({ onBack }: { onBack: () => void }) {
  const { workspace, t, locale, run } = useOrbit();
  return (
    <div className="min-h-full pb-4">
      <MobileHeader
        title={t("navNotifications")}
        subtitle={`${localizeDigits(workspace.notifications.filter((n) => !n.read).length, locale)} ${locale === "fa" ? "خوانده‌نشده" : "unread"}`}
        onBack={onBack}
        right={<button onClick={() => void run("markAllRead")} className="rounded-lg bg-brand-50 px-2 py-1 text-[9.5px] font-medium text-brand-600">{t("markAllRead")}</button>}
      />
      <div className="space-y-1.5 p-3.5">
        {workspace.notifications.map((notification) => (
          <button
            key={notification.id}
            onClick={() => void run("markRead", { id: notification.id })}
            className={cn("flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-start", notification.read ? "border-line bg-white" : "border-brand-100 bg-brand-50/50")}
          >
            <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg", notification.kind === "release" ? "bg-violet-50 text-violet-600" : notification.kind === "finance" ? "bg-amber-50 text-amber-500" : notification.kind === "sync" ? "bg-mint-50 text-mint-500" : "bg-brand-50 text-brand-600")}>
              {notification.kind === "finance" ? <Wallet size={13} /> : notification.kind === "calendar" ? <CalendarDays size={13} /> : notification.kind === "sync" ? <RefreshCw size={13} /> : <Bell size={13} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-medium text-ink">{notification.title}</span>
              <span className="mt-0.5 block text-[9.5px] leading-relaxed text-muted">{notification.body}</span>
              <span className="mt-1 block text-[8.5px] text-faint">{relativeTime(notification.createdAt, locale)}</span>
            </span>
            {!notification.read ? <span className="mt-1 size-1.5 shrink-0 rounded-full bg-brand-500" /> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- FUTURE -------------------------------- */

export function AndroidSearch({ onBack, onNavigate }: { onBack: () => void; onNavigate: (screen: AndroidScreen) => void }) {
  const { workspace, t, locale } = useOrbit();
  const [query, setQuery] = useState("");
  const q = query.toLowerCase().trim();

  const notes = q ? workspace.notes.filter((note) => `${note.title} ${note.body} ${note.tag}`.toLowerCase().includes(q)) : workspace.notes.slice(0, 3);
  const files = q ? workspace.files.filter((file) => `${file.name} ${file.folder}`.toLowerCase().includes(q)) : workspace.files.slice(0, 3);
  const events = q ? workspace.events.filter((event) => event.title.toLowerCase().includes(q)) : upcomingEvents(workspace, 2);

  return (
    <div className="min-h-full pb-4">
      <div className="sticky top-0 z-20 border-b border-line bg-white/95 px-3.5 py-2.5 backdrop-blur">
        <div className="flex items-center gap-2">
          <button onClick={onBack} aria-label="Back" className="grid size-8 place-items-center rounded-xl border border-line text-ink-soft"><ChevronLeft size={16} className="rtl:rotate-180" /></button>
          <div className="flex h-9 flex-1 items-center gap-2 rounded-xl border border-line bg-canvas/60 px-2.5">
            <Search size={13} className="text-faint" />
            <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchEverything")} className="h-7 min-w-0 flex-1 bg-transparent text-[11.5px] outline-none placeholder:text-faint" />
            {query ? <button onClick={() => setQuery("")} aria-label="Clear"><X size={13} className="text-faint" /></button> : null}
          </div>
        </div>
        <div className="mt-2 flex gap-1.5">
          {[t("all"), t("navNotes"), t("navFiles"), t("navCalendar")].map((filter, index) => (
            <span key={filter} className={cn("rounded-full border px-2 py-0.5 text-[9px]", index === 0 ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-muted")}>{filter}</span>
          ))}
        </div>
      </div>
      <div className="space-y-3 p-3.5">
        <div>
          <p className="mb-1.5 flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.1em] text-faint">
            {t("notesResults")} <span>{localizeDigits(notes.length, locale)}</span>
          </p>
          <div className="space-y-1.5">
            {notes.map((note) => (
              <button key={note.id} onClick={() => onNavigate("notes")} className="flex w-full items-center gap-2.5 rounded-xl border border-line bg-white p-2.5 text-start">
                <span className="grid size-7 place-items-center rounded-lg bg-brand-50 text-brand-600"><NotebookPen size={13} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10.5px] font-medium text-ink">{note.title}</span>
                  <span className="block truncate text-[9px] text-muted">{note.body}</span>
                </span>
                <Pill tone="blue">{note.tag}</Pill>
              </button>
            ))}
            {notes.length === 0 ? <p className="py-2 text-center text-[10px] text-muted">{t("noResults")}</p> : null}
          </div>
        </div>
        <div>
          <p className="mb-1.5 flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.1em] text-faint">
            {t("filesResults")} <span>{localizeDigits(files.length, locale)}</span>
          </p>
          <div className="space-y-1.5">
            {files.map((file) => {
              const Icon = FILE_ICONS[file.kind] ?? FileText;
              return (
                <button key={file.id} onClick={() => onNavigate("files")} className="flex w-full items-center gap-2.5 rounded-xl border border-line bg-white p-2.5 text-start">
                  <span className="grid size-7 place-items-center rounded-lg bg-violet-50 text-violet-600"><Icon size={13} /></span>
                  <span className="min-w-0 flex-1 truncate text-[10.5px] text-ink">{file.name}</span>
                  <span className="text-[9px] text-faint">{file.folder}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <p className="mb-1.5 flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.1em] text-faint">
            {t("eventsResults")} <span>{localizeDigits(events.length, locale)}</span>
          </p>
          <div className="space-y-1.5">
            {events.map((event) => (
              <button key={event.id} onClick={() => onNavigate("calendar")} className="flex w-full items-center gap-2.5 rounded-xl border border-line bg-white p-2.5 text-start">
                <span className="grid size-7 place-items-center rounded-lg bg-mint-50 text-mint-500"><CalendarDays size={13} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10.5px] text-ink">{event.title}</span>
                  <span className="block text-[9px] text-faint">{formatDate(event.startsAt, locale)} · {formatTime(event.startsAt, locale)}</span>
                </span>
                <ArrowUpRight size={12} className="text-faint" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- PROFILE -------------------------------- */

export function AndroidProfile({
  onBack,
  onNavigate,
  onSignOut,
}: {
  onBack: () => void;
  onNavigate: (screen: AndroidScreen) => void;
  onSignOut: () => void;
}) {
  const { workspace, t, locale, metrics, setLocale, run } = useOrbit();
  const rows: Array<{ label: string; icon: typeof UserRound; screen: AndroidScreen; value?: string }> = [
    { label: t("navNotes"), icon: NotebookPen, screen: "notes", value: localizeDigits(workspace.notes.length, locale) },
    { label: t("navFiles"), icon: FilesIcon, screen: "files", value: localizeDigits(workspace.files.length, locale) },
    { label: t("navDevices"), icon: MonitorSmartphone, screen: "devices", value: localizeDigits(workspace.devices.length, locale) },
    { label: t("navNotifications"), icon: Bell, screen: "notifications", value: localizeDigits(metrics.unread, locale) },
    { label: t("navSettings"), icon: Settings, screen: "settings" },
  ];

  return (
    <div className="min-h-full pb-4">
      <div className="relative overflow-hidden rounded-b-[26px] bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-4 pb-8 pt-3 text-white">
        <div className="pointer-events-none absolute -end-10 -top-14 size-40 rounded-full bg-brand-500/30 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <button onClick={onBack} aria-label="Back" className="grid size-8 place-items-center rounded-xl border border-white/12 bg-white/8"><ChevronLeft size={16} className="rtl:rotate-180" /></button>
          <p className="text-[11.5px] font-medium">{t("profile")}</p>
          <button onClick={() => onNavigate("settings")} aria-label={t("navSettings")} className="grid size-8 place-items-center rounded-xl border border-white/12 bg-white/8"><Settings size={14} /></button>
        </div>
        <div className="relative mt-3 flex items-center gap-3">
          <Avatar name={workspace.user.name} size={56} status />
          <div className="min-w-0">
            <p className="truncate text-[16px] font-semibold">{workspace.user.name}</p>
            <p className="truncate text-[10px] text-white/55">{workspace.user.role}</p>
            <div className="mt-1 flex items-center gap-1">
              <Pill tone="dark">{workspace.user.plan}</Pill>
              <Pill tone="dark">{metrics.onlineDevices} {t("online")}</Pill>
            </div>
          </div>
        </div>
        <div className="relative mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            { label: t("navNotes"), value: workspace.notes.length },
            { label: t("navFiles"), value: workspace.files.length },
            { label: t("navDevices"), value: workspace.devices.length },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-white/12 bg-white/8 py-1.5 backdrop-blur">
              <p className="text-[14px] font-semibold tabular">{localizeDigits(item.value, locale)}</p>
              <p className="text-[8.5px] text-white/50">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 px-3.5 pt-3">
        <div className="rounded-2xl border border-line bg-white p-2.5">
          <div className="flex items-center gap-2 px-1 py-1.5">
            <span className="grid size-7 place-items-center rounded-lg bg-canvas text-ink-soft"><Mail size={13} /></span>
            <div className="min-w-0">
              <p className="text-[9px] text-faint">{t("email")}</p>
              <p className="truncate text-[11px] font-medium text-ink">{workspace.user.email}</p>
            </div>
            <ShieldCheck size={14} className="ms-auto text-mint-500" />
          </div>
          <div className="mt-1 border-t border-line-soft pt-2">
            <p className="flex items-center justify-between px-1 text-[9.5px] text-muted">
              <span>{t("language")}</span>
              <span className="inline-flex rounded-lg border border-line bg-canvas p-0.5">
                {(["en", "fa"] as const).map((code) => (
                  <button key={code} onClick={() => setLocale(code)} className={cn("rounded-md px-2 py-0.5 text-[9.5px]", locale === code ? "bg-white font-medium text-brand-600 shadow-sm" : "text-muted")}>
                    {code === "en" ? "English" : "فارسی"}
                  </button>
                ))}
              </span>
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map((row, index) => (
            <button
              key={row.screen}
              onClick={() => onNavigate(row.screen)}
              className={cn("flex w-full items-center gap-2.5 px-3 py-2.5 text-start", index !== rows.length - 1 && "border-b border-line-soft")}
            >
              <span className="grid size-7 place-items-center rounded-lg bg-canvas text-ink-soft"><row.icon size={13} /></span>
              <span className="flex-1 text-[11px] text-ink">{row.label}</span>
              {row.value ? <span className="text-[10px] text-faint">{row.value}</span> : null}
              <ChevronRight size={13} className="text-faint rtl:rotate-180" />
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-line bg-white p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-ink">{t("cloudStorage")}</p>
              <p className="text-[9px] text-muted">{localizeDigits(workspace.user.storageUsedGb, locale)} / {localizeDigits(workspace.user.storageTotalGb, locale)} GB</p>
            </div>
            <Donut value={metrics.storagePct} size={40} stroke={5} tone="violet">
              <span className="text-[8.5px] font-semibold tabular text-ink">{localizeDigits(metrics.storagePct, locale)}%</span>
            </Donut>
          </div>
        </div>

        <button onClick={() => void run("clearChat")} className="flex w-full items-center gap-2.5 rounded-2xl border border-line bg-white px-3 py-2.5 text-start">
          <span className="grid size-7 place-items-center rounded-lg bg-brand-50 text-brand-600"><Sparkles size={13} /></span>
          <span className="flex-1 text-[11px] text-ink">{t("clearChat")}</span>
          <ChevronRight size={13} className="text-faint rtl:rotate-180" />
        </button>

        <button onClick={onSignOut} className="flex w-full items-center gap-2.5 rounded-2xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-start">
          <span className="grid size-7 place-items-center rounded-lg bg-white text-rose-500"><LogOut size={13} /></span>
          <span className="flex-1 text-[11px] font-medium text-rose-500">{t("signOut")}</span>
        </button>

        <p className="pb-1 text-center text-[8.5px] text-faint">ORBIT 3.0.4 · Android · {formatDate(workspace.user.joinedAt, locale, { year: "numeric", month: "long" })}</p>
      </div>
    </div>
  );
}

/* -------------------------------- SETTINGS -------------------------------- */

export function AndroidSettings({
  onBack,
  onReplay,
  onSignOut,
}: {
  onBack: () => void;
  onReplay: () => void;
  onSignOut: () => void;
}) {
  const { workspace, t, locale, run, setLocale } = useOrbit();
  const prefs = workspace.prefs;
  const update = (payload: Record<string, unknown>) => void run("updatePrefs", payload);

  return (
    <div className="min-h-full pb-4">
      <MobileHeader title={t("navSettings")} subtitle={t("settingsSubtitle")} onBack={onBack} right={<Pill tone="neutral">3.0.4</Pill>} />
      <div className="space-y-2.5 p-3.5">
        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">{t("general")}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-[11px] text-ink"><Globe2 size={13} className="text-brand-500" /> {t("language")}</span>
            <span className="inline-flex rounded-lg border border-line bg-canvas p-0.5">
              {(["en", "fa"] as const).map((code) => (
                <button key={code} onClick={() => setLocale(code)} className={cn("rounded-md px-2.5 py-1 text-[10px]", locale === code ? "bg-white font-medium text-brand-600 shadow-sm" : "text-muted")}>
                  {code === "en" ? "English" : "فارسی"}
                </button>
              ))}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-line-soft pt-2.5">
            <span className="inline-flex items-center gap-2 text-[11px] text-ink"><CalendarDays size={13} className="text-brand-500" /> {t("startWeek")}</span>
            <select value={prefs.weekStart} onChange={(event) => update({ weekStart: event.target.value })} className="rounded-lg border border-line bg-canvas px-2 py-1 text-[10px] text-ink-soft">
              <option value="mon">{t("monday")}</option>
              <option value="sun">{t("sunday")}</option>
            </select>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">{locale === "fa" ? "تنظیمات ایران" : "Iranian settings"}</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <label className="block">
              <span className="mb-1 block text-[8.5px] text-faint">{locale === "fa" ? "تقویم" : "Calendar"}</span>
              <select value={prefs.calendarSystem} onChange={(event) => update({ calendarSystem: event.target.value })} className="w-full rounded-lg border border-line bg-canvas px-2 py-1 text-[10px] text-ink-soft">
                <option value="jalali">{locale === "fa" ? "هجری شمسی" : "Jalali"}</option>
                <option value="gregorian">{locale === "fa" ? "میلادی" : "Gregorian"}</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[8.5px] text-faint">{locale === "fa" ? "واحد پول" : "Currency"}</span>
              <select value={prefs.currency} onChange={(event) => update({ currency: event.target.value })} className="w-full rounded-lg border border-line bg-canvas px-2 py-1 text-[10px] text-ink-soft">
                <option value="toman">{locale === "fa" ? "تومان" : "Toman"}</option>
                <option value="rial">{locale === "fa" ? "ریال" : "Rial"}</option>
              </select>
            </label>
          </div>
          <div className="mt-2 flex items-center justify-between text-[9.5px]">
            <span className="text-muted">{locale === "fa" ? "شهر آب‌وهوا" : "Weather city"}</span>
            <select value={prefs.city} onChange={(event) => update({ city: event.target.value })} className="rounded-lg border border-line bg-canvas px-2 py-1 text-[10px] text-ink-soft">
              {IRAN_CITIES.map((city) => <option key={city.key} value={city.key}>{locale === "fa" ? city.fa : city.en}</option>)}
            </select>
          </div>
          <div className="mt-2 border-t border-line-soft pt-2">
            <p className="text-[8.5px] text-faint">{locale === "fa" ? "ویجت‌های فعال داشبورد" : "Active dashboard widgets"}</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {[["clock", "ساعت"], ["market", "بازار"], ["weather", "آب‌وهوا"], ["tasks", "کارها"], ["pet", "حیوان"], ["storage", "حافظه"]].map(([key, label]) => {
                const enabled = prefs.widgets.includes(key as never);
                return (
                  <button
                    key={key}
                    onClick={() => update({ widgets: enabled ? prefs.widgets.filter((item) => item !== key) : [...prefs.widgets, key] })}
                    className={cn("rounded-full border px-2 py-0.5 text-[8.5px]", enabled ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line text-muted")}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between text-[9.5px]">
            <span className="text-muted">{locale === "fa" ? "یادآور مراقبت حیوان" : "Pet care reminders"}</span>
            <button onClick={() => void run("updatePrefs", { petReminders: !prefs.petReminders })} className={cn("h-4 w-8 rounded-full transition", prefs.petReminders ? "bg-brand-500" : "bg-slate-200")} aria-label="pet reminders">
              <span className={cn("block size-3.5 rounded-full bg-white transition-all", prefs.petReminders ? "ms-4" : "ms-0.5")} />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">{t("appearance")}</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {([
              { key: "light", label: t("light"), icon: Sun },
              { key: "dark", label: t("dark"), icon: Moon },
              { key: "system", label: t("system"), icon: MonitorSmartphone },
            ] as const).map((theme) => (
              <button
                key={theme.key}
                onClick={() => update({ theme: theme.key })}
                className={cn("rounded-xl border p-2 text-center", prefs.theme === theme.key ? "border-brand-300 bg-brand-50/60 text-brand-600" : "border-line text-muted")}
              >
                <theme.icon size={14} className="mx-auto" />
                <span className="mt-1 block text-[9.5px]">{theme.label}</span>
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-line-soft pt-2.5">
            <span className="inline-flex items-center gap-2 text-[11px] text-ink"><Palette size={13} className="text-violet-500" /> {t("accent")}</span>
            <div className="flex gap-1.5">
              {([
                { key: "blue", className: "bg-brand-500" },
                { key: "violet", className: "bg-violet-500" },
              ] as const).map((accent) => (
                <button key={accent.key} onClick={() => update({ accent: accent.key })} className={cn("size-6 rounded-full ring-2 ring-offset-2", accent.className, prefs.accent === accent.key ? "ring-brand-300" : "ring-transparent")} aria-label={accent.key} />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">{t("preferences")}</p>
          {[
            { label: t("navNotifications"), hint: t("weeklyReport"), value: prefs.notifications, patch: { notifications: !prefs.notifications }, icon: Bell },
            { label: t("quietHours"), hint: "22:00 — 07:00", value: prefs.quietHours, patch: { quietHours: !prefs.quietHours }, icon: Moon },
            { label: t("syncAcrossDevices"), hint: `${workspace.devices.length} ${t("platforms")}`, value: prefs.sync, patch: { sync: !prefs.sync }, icon: RefreshCw },
            { label: t("twoFactor"), hint: "Authenticator app", value: prefs.twoFactor, patch: { twoFactor: !prefs.twoFactor }, icon: Shield },
          ].map((row) => (
            <div key={row.label} className="mt-2 flex items-center gap-2 border-t border-line-soft pt-2 first:border-0 first:pt-0">
              <span className="grid size-6 place-items-center rounded-md bg-canvas text-ink-soft"><row.icon size={12} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] text-ink">{row.label}</p>
                <p className="truncate text-[8.5px] text-faint">{row.hint}</p>
              </div>
              <Toggle checked={row.value} onChange={() => update(row.patch)} label={row.label} />
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-line bg-white p-3">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">{t("account")}</p>
          <div className="mt-2 flex items-center gap-2">
            <Avatar name={workspace.user.name} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-ink">{workspace.user.name}</p>
              <p className="truncate text-[9px] text-muted">{workspace.user.email}</p>
            </div>
            <Pill tone="violet">{workspace.user.plan}</Pill>
          </div>
          <div className="mt-2 flex items-center justify-between rounded-lg bg-canvas/70 px-2 py-1.5 text-[9px] text-muted">
            <span>{t("memberSince")}</span>
            <span className="text-ink-soft">{formatDate(workspace.user.joinedAt, locale, { month: "short", year: "numeric" })}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-2">
          <button onClick={onReplay} className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-start">
            <span className="grid size-7 place-items-center rounded-lg bg-brand-50 text-brand-600"><Sparkles size={13} /></span>
            <span className="flex-1 text-[10.5px] text-ink">{locale === "fa" ? "پخش دوباره معرفی" : "Replay introduction"}</span>
            <ChevronRight size={13} className="text-faint rtl:rotate-180" />
          </button>
          <button onClick={onSignOut} className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-start">
            <span className="grid size-7 place-items-center rounded-lg bg-rose-50 text-rose-500"><LogOut size={13} /></span>
            <span className="flex-1 text-[10.5px] text-rose-500">{t("signOut")}</span>
            <ChevronRight size={13} className="text-faint rtl:rotate-180" />
          </button>
        </div>

        <p className="pb-1 text-center text-[8.5px] leading-relaxed text-faint">
          ORBIT 3.0.4 (build 2026.05) · Android 16<br />Your Digital Command Center
        </p>
      </div>
    </div>
  );
}
