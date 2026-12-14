"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryFull,
  CalendarDays,
  Check,
  ChevronRight,
  Cloud,
  CloudSun,
  Droplets,
  FolderSync,
  HardDrive,
  Heart,
  Laptop,
  MessageSquareText,
  MonitorSmartphone,
  NotebookPen,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Sun,
  TrendingDown,
  TrendingUp,
  Upload,
  Wallet,
  Wind,
} from "lucide-react";
import { OrbitMark } from "@/components/brand";
import { useClock, useOrbit } from "@/components/orbit-provider";
import {
  AreaChart,
  Avatar,
  Button,
  Card,
  Donut,
  Pill,
  Progress,
  SectionTitle,
  cn,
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
import { LiveStrip, useWeather } from "@/components/modules/market-weather";
import { cityByKey } from "@/lib/iran";
import { formatJalali } from "@/lib/jalali";
import type { DeskView } from "./nav";

const KIND_STYLE: Record<string, { bg: string; text: string; dot: string }> = {
  meeting: { bg: "bg-brand-50", text: "text-brand-600", dot: "bg-brand-500" },
  focus: { bg: "bg-violet-50", text: "text-violet-600", dot: "bg-violet-500" },
  personal: { bg: "bg-mint-50", text: "text-mint-500", dot: "bg-mint-500" },
  travel: { bg: "bg-amber-50", text: "text-amber-500", dot: "bg-amber-500" },
  finance: { bg: "bg-rose-50", text: "text-rose-500", dot: "bg-rose-500" },
};

export function DesktopDashboard({ onNavigate }: { onNavigate: (view: DeskView) => void }) {
  const { workspace, t, locale, metrics, run, pending } = useOrbit();
  const now = useClock();
  const [taskDraft, setTaskDraft] = useState("");
  const { data: liveWeather } = useWeather(workspace.prefs.city);
  const weatherCity = cityByKey(workspace.prefs.city);

  const tasks = dashboardTasks(workspace);
  const events = upcomingEvents(workspace, 3);
  const notes = workspace.notes.slice(0, 3);
  const seriesValues = metrics.series.map((point) => point.spend);
  const greeting = now ? t(greetingKey(now)) : t("welcomeBack");
  const firstName = workspace.user.name.split(" ")[0];

  const clock = now
    ? new Intl.DateTimeFormat(intlLocale(locale), {
        hour: "2-digit",
        minute: "2-digit",
        hour12: locale === "en",
      }).format(now)
    : "--:--";
  const longDate = now
    ? new Intl.DateTimeFormat(intlLocale(locale), {
        weekday: "long",
        month: "long",
        day: "numeric",
      }).format(now)
    : "";

  const addTask = async () => {
    if (!taskDraft.trim()) return;
    await run("addTask", { title: taskDraft.trim() });
    setTaskDraft("");
  };

  return (
    <div className="rise space-y-4 lg:space-y-5">
      {/* welcome banner */}
      <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-navy-950 via-navy-850 to-navy-700 p-5 text-white shadow-[0_24px_60px_-30px_rgba(10,21,49,0.8)] lg:p-7">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -end-24 -top-28 size-80 rounded-full bg-brand-500/28 blur-3xl" />
          <div className="absolute -bottom-32 start-1/3 size-72 rounded-full bg-violet-500/22 blur-3xl" />
          <svg className="absolute end-6 top-1/2 hidden -translate-y-1/2 opacity-40 lg:block" width="420" height="420" viewBox="0 0 420 420" fill="none" aria-hidden="true">
            <circle cx="210" cy="210" r="150" stroke="rgba(255,255,255,0.14)" strokeDasharray="2 8" />
            <ellipse cx="210" cy="210" rx="196" ry="66" transform="rotate(-24 210 210)" stroke="rgba(155,175,255,0.35)" strokeWidth="1.1" />
            <ellipse cx="210" cy="210" rx="160" ry="52" transform="rotate(-24 210 210)" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <circle cx="366" cy="142" r="4" fill="#9A85FF" />
            <circle cx="74" cy="288" r="3" fill="#6690FF" />
            <circle cx="210" cy="210" r="60" stroke="rgba(255,255,255,0.1)" />
          </svg>
        </div>

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-white/55">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/8 px-2 py-0.5">
                <span className="size-1.5 rounded-full bg-mint-500" /> {t("online")} · 3 {t("navDevices").toLowerCase()}
              </span>
              <span className="tabular">{locale === "fa" || workspace.prefs.calendarSystem === "jalali" ? formatJalali(now ?? new Date(), locale, { withWeekday: true }) : longDate}</span>
            </div>
            <h2 className="mt-3 text-[clamp(1.35rem,2.1vw,1.85rem)] font-semibold leading-tight tracking-[-0.03em]">
              {greeting}, {firstName}.
            </h2>
            <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-white/60">
              {t("dashboardSubtitle")}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={() => onNavigate("notes")}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[12px] font-semibold text-navy-900 transition hover:bg-white/90"
              >
                <NotebookPen size={13} /> {t("newNote")}
              </button>
              <button
                onClick={() => onNavigate("calendar")}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 text-[12px] font-medium text-white backdrop-blur transition hover:bg-white/15"
              >
                <CalendarDays size={13} /> {t("todayAgenda")}
              </button>
              <button
                onClick={() => onNavigate("assistant")}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-[12px] font-medium text-white/85 backdrop-blur transition hover:bg-white/10"
              >
                <Sparkles size={13} className="text-violet-300" /> {t("aiCta")}
              </button>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:flex-row lg:flex-col lg:items-end">
            <div className="rounded-2xl border border-white/12 bg-white/8 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center justify-between gap-6">
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.16em] text-white/45">{t("weather")} · {locale === "fa" ? weatherCity.fa : weatherCity.en}</p>
                  <p className="mt-1 text-[26px] font-semibold leading-none tabular">
                    {liveWeather && !liveWeather.unavailable ? `${localizeDigits(liveWeather.current.tempC, locale)}°` : "—"}
                    <span className="ms-1 text-[12px] font-normal text-white/55">C</span>
                  </p>
                  <p className="mt-1 text-[10.5px] text-white/60">
                    {liveWeather ? (locale === "fa" ? liveWeather.current.conditionFa : liveWeather.current.conditionEn) : t("loading")} · Open-Meteo
                  </p>
                </div>
                <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-amber-300 ring-1 ring-white/10">
                  <Sun size={22} />
                </span>
              </div>
              <div className="mt-2.5 flex items-center gap-3 border-t border-white/10 pt-2 text-[9.5px] text-white/50">
                <span className="inline-flex items-center gap-1"><Droplets size={10} /> {liveWeather ? localizeDigits(liveWeather.current.humidity, locale) : "—"}%</span>
                <span className="inline-flex items-center gap-1"><Wind size={10} /> {liveWeather ? localizeDigits(liveWeather.current.windKmh, locale) : "—"} km/h</span>
              </div>
            </div>
            <div className="rounded-2xl border border-white/12 bg-white/8 px-4 py-2.5 text-center backdrop-blur-md">
              <p className="text-[9.5px] uppercase tracking-[0.16em] text-white/45">{t("today")}</p>
              <p className="text-[22px] font-semibold leading-tight tabular">{clock}</p>
            </div>
          </div>
        </div>
      </section>

      <LiveStrip onOpen={(target) => onNavigate(target)} />

      {/* stat tiles */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile
          icon={<Check size={15} />}
          tint="bg-brand-50 text-brand-600"
          label={t("dailyTasks")}
          value={`${localizeDigits(metrics.tasksDoneToday, locale)} / ${localizeDigits(metrics.tasksToday, locale)}`}
          hint={t("todayFocus")}
          progress={metrics.taskProgress}
          onClick={() => onNavigate("calendar")}
        />
        <StatTile
          icon={<HardDrive size={15} />}
          tint="bg-violet-50 text-violet-600"
          label={t("storage")}
          value={`${localizeDigits(metrics.storageUsedGb, locale)} GB`}
          hint={`${localizeDigits(100 - metrics.storagePct, locale)}% ${t("free")}`}
          progress={metrics.storagePct}
          tone="violet"
          onClick={() => onNavigate("files")}
        />
        <StatTile
          icon={<Wallet size={15} />}
          tint="bg-rose-50 text-rose-500"
          label={t("monthlyExpenses")}
          value={formatMoney(metrics.spentThisMonth, locale)}
          hint={`${metrics.spentDelta > 0 ? "+" : ""}${localizeDigits(metrics.spentDelta, locale)}% vs ${t("last6Months").toLowerCase()}`}
          progress={metrics.budgetUsed}
          tone="amber"
          delta={metrics.spentDelta}
          onClick={() => onNavigate("finance")}
        />
        <StatTile
          icon={<MonitorSmartphone size={15} />}
          tint="bg-mint-50 text-mint-500"
          label={t("devicesOnline")}
          value={`${localizeDigits(metrics.onlineDevices, locale)} / ${localizeDigits(workspace.devices.length, locale)}`}
          hint={t("syncedJustNow")}
          progress={Math.round((metrics.onlineDevices / Math.max(1, workspace.devices.length)) * 100)}
          tone="mint"
          onClick={() => onNavigate("devices")}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_336px] lg:gap-5">
        {/* left column */}
        <div className="space-y-4 lg:space-y-5">
          <Card className="p-4 lg:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[14px] font-semibold text-ink">{t("financialOverview")}</h3>
                  <Pill tone="blue">{t("thisMonth")}</Pill>
                </div>
                <p className="mt-1 text-[11.5px] text-muted">
                  {t("income")} {formatMoney(metrics.incomeThisMonth, locale)} · {t("expenses")} {formatMoney(metrics.spentThisMonth, locale)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-end">
                  <p className="text-[19px] font-semibold leading-none tabular text-ink">{formatMoney(metrics.spentThisMonth, locale)}</p>
                  <p className={cn("mt-1 inline-flex items-center gap-1 text-[10px] font-medium", metrics.spentDelta > 0 ? "text-rose-500" : "text-mint-500")}>
                    {metrics.spentDelta > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {localizeDigits(Math.abs(metrics.spentDelta), locale)}% {locale === "fa" ? "نسبت به ماه گذشته" : "vs last month"}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => onNavigate("finance")}>
                  {t("viewAll")} <ArrowRight size={12} className="rtl:rotate-180" />
                </Button>
              </div>
            </div>
            <div className="mt-3">
              <AreaChart
                data={metrics.series.map((point) => ({ label: point.label, income: point.income, spend: point.spend }))}
                locale={locale}
                formatValue={(value) => formatMoney(value * 100, locale, true)}
                height={146}
              />
            </div>
            <div className="mt-2 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-canvas/50 rtl:divide-x-reverse">
              {[
                { label: t("income"), value: metrics.incomeThisMonth, tone: "text-mint-500" },
                { label: t("expenses"), value: metrics.spentThisMonth, tone: "text-rose-500" },
                { label: t("balance"), value: metrics.incomeThisMonth - metrics.spentThisMonth, tone: "text-brand-600" },
              ].map((item) => (
                <div key={item.label} className="px-3 py-2">
                  <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">{item.label}</p>
                  <p className={cn("mt-0.5 text-[12.5px] font-semibold tabular", item.tone)}>{formatMoney(item.value, locale)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <span className="text-[10.5px] text-muted">{t("budget")}</span>
              <Progress value={metrics.budgetUsed} tone={metrics.budgetUsed > 85 ? "amber" : "blue"} height="h-1" className="flex-1" />
              <span className="text-[10.5px] tabular text-ink-soft">
                {localizeDigits(metrics.budgetUsed, locale)}% {t("ofBudget")}
              </span>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
            <Card className="p-4 lg:p-5">
              <SectionTitle
                title={t("dailyTasks")}
                subtitle={`${localizeDigits(metrics.tasksDoneToday, locale)} ${t("tasksDone")}`}
                icon={<Check size={14} />}
                action={<Pill tone="mint">{localizeDigits(metrics.taskProgress, locale)}%</Pill>}
              />
              <div className="mt-3 space-y-1.5">
                {tasks.slice(0, 4).map((task) => (
                  <button
                    key={task.id}
                    onClick={() => void run("toggleTask", { id: task.id })}
                    disabled={pending}
                    className="group flex w-full items-center gap-2.5 rounded-xl border border-transparent px-1.5 py-1.5 text-start transition hover:border-line hover:bg-canvas/70"
                  >
                    <span
                      className={cn(
                        "grid size-[18px] shrink-0 place-items-center rounded-[6px] border transition",
                        task.done
                          ? "border-brand-500 bg-brand-500 text-white"
                          : "border-line bg-white text-transparent group-hover:border-brand-300",
                      )}
                    >
                      <Check size={11} strokeWidth={3} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-[12px]", task.done ? "text-faint line-through" : "text-ink")}>
                        {task.title}
                      </span>
                      <span className="block truncate text-[10px] text-faint">
                        {formatTime(task.startsAt, locale)}
                        {task.location ? ` · ${task.location}` : ""}
                      </span>
                    </span>
                    <span className={cn("size-1.5 shrink-0 rounded-full", KIND_STYLE[task.kind]?.dot ?? "bg-line")} />
                  </button>
                ))}
                {tasks.length === 0 ? <p className="py-4 text-center text-[11.5px] text-muted">{t("allCaughtUp")}</p> : null}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void addTask();
                }}
                className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-line bg-canvas/50 p-1 ps-2.5"
              >
                <Plus size={13} className="text-faint" />
                <input
                  value={taskDraft}
                  onChange={(event) => setTaskDraft(event.target.value)}
                  placeholder={`${t("add")} ${t("dailyTasks").toLowerCase()}…`}
                  className="h-7 min-w-0 flex-1 bg-transparent text-[11.5px] outline-none placeholder:text-faint"
                />
                <button type="submit" className="rounded-lg bg-navy-900 px-2 py-1 text-[10.5px] font-medium text-white transition hover:bg-navy-800">
                  {t("add")}
                </button>
              </form>
            </Card>

            <Card className="p-4 lg:p-5">
              <SectionTitle
                title={t("upcomingEvents")}
                subtitle={formatDate(new Date().toISOString(), locale, { weekday: "long", month: "short", day: "numeric" })}
                icon={<CalendarDays size={14} />}
                action={
                  <button onClick={() => onNavigate("calendar")} className="text-[10.5px] font-medium text-brand-600 hover:underline">
                    {t("seeAll")}
                  </button>
                }
              />
              <div className="mt-3 space-y-2">
                {events.map((event) => {
                  const style = KIND_STYLE[event.kind] ?? KIND_STYLE.meeting;
                  return (
                    <div key={event.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2 transition hover:shadow-soft">
                      <div className={cn("grid w-10 shrink-0 place-items-center rounded-lg py-1", style.bg, style.text)}>
                        <span className="text-[9px] font-medium uppercase">{formatDate(event.startsAt, locale, { weekday: "short" })}</span>
                        <span className="text-[12.5px] font-semibold leading-tight tabular">{formatDate(event.startsAt, locale, { day: "numeric" })}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-ink">{event.title}</p>
                        <p className="truncate text-[10px] text-muted">
                          {formatTime(event.startsAt, locale)}
                          {event.location ? ` · ${event.location}` : ""}
                        </p>
                      </div>
                      <Pill tone={event.kind === "meeting" ? "blue" : event.kind === "travel" ? "amber" : "violet"}>
                        {t(event.kind === "focus" ? "focusTime" : event.kind === "personal" ? "personal" : event.kind === "travel" ? "travel" : "meeting")}
                      </Pill>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => onNavigate("calendar")}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-2 text-[11px] font-medium text-muted transition hover:border-brand-300 hover:text-brand-600"
              >
                <Plus size={12} /> {t("addEvent")}
              </button>
            </Card>
          </div>

          <Card className="p-4 lg:p-5">
            <SectionTitle
              title={t("recentNotes")}
              subtitle={`${localizeDigits(workspace.notes.length, locale)} ${t("notesCount")}`}
              icon={<NotebookPen size={14} />}
              action={
                <button onClick={() => onNavigate("notes")} className="inline-flex items-center gap-1 text-[10.5px] font-medium text-brand-600 hover:underline">
                  {t("seeAll")} <ChevronRight size={11} className="rtl:rotate-180" />
                </button>
              }
            />
            <div className="mt-3 grid gap-2 md:grid-cols-3">
              {notes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => onNavigate("notes")}
                  className="group flex flex-col rounded-xl border border-line bg-white p-3 text-start transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Pill tone={note.tag === "Design" ? "violet" : note.tag === "Finance" ? "amber" : "blue"}>{note.tag}</Pill>
                    <span className="text-[9.5px] text-faint">{relativeTime(note.updatedAt, locale)}</span>
                  </div>
                  <p className="mt-2 line-clamp-1 text-[12px] font-semibold text-ink group-hover:text-brand-600">{note.title}</p>
                  <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-muted">{note.body}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-brand-600 opacity-0 transition group-hover:opacity-100">
                    {t("openWorkspace")} <ArrowRight size={10} className="rtl:rotate-180" />
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* right rail */}
        <div className="space-y-4 lg:space-y-5">
          <div className="relative overflow-hidden rounded-[20px] border border-navy-800 bg-gradient-to-br from-navy-900 via-navy-850 to-navy-800 p-4 text-white shadow-float">
            <div className="pointer-events-none absolute -end-10 -top-12 size-40 rounded-full bg-violet-500/35 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -start-10 size-36 rounded-full bg-brand-500/30 blur-2xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-xl bg-white/12 ring-1 ring-white/15">
                    <OrbitMark size={18} variant="white" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold leading-none">{t("aiTitle")}</p>
                    <p className="mt-1 text-[9.5px] text-white/50">{t("aiSubtitle")}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[9px]">
                  <Sparkles size={9} className="text-violet-300" /> Pro
                </span>
              </div>
              <div className="mt-3 rounded-xl border border-white/10 bg-white/8 p-2.5">
                <p className="text-[11px] leading-relaxed text-white/80">“{t("aiCardLine")}”</p>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[t("suggestion1"), t("suggestion2")].map((label) => (
                  <button
                    key={label}
                    onClick={() => onNavigate("assistant")}
                    className="rounded-full border border-white/12 bg-white/5 px-2 py-1 text-[9.5px] text-white/70 transition hover:bg-white/12 hover:text-white"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => onNavigate("assistant")}
                className="mt-3 flex w-full items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-start text-[11px] text-navy-900 transition hover:bg-white/90"
              >
                <MessageSquareText size={13} className="text-brand-600" />
                <span className="flex-1">{t("aiCta")}</span>
                <ArrowRight size={12} className="text-brand-600 rtl:rotate-180" />
              </button>
            </div>
          </div>

          {workspace.prefs.widgets.includes("pet") ? (
          <button onClick={() => onNavigate("pets")} className="w-full rounded-[20px] border border-line bg-white p-4 text-start shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-xl bg-rose-50 text-rose-500"><Heart size={14} /></span>
                <div>
                  <p className="text-[12px] font-semibold text-ink">{workspace.pet?.name ?? "ORBIT Pets"}</p>
                  <p className="text-[9.5px] text-muted">{workspace.pet ? (locale === "fa" ? "همراه شما" : "Your companion") : t("navPets")}</p>
                </div>
              </div>
              <ArrowRight size={13} className="text-faint rtl:rotate-180" />
            </div>
            {workspace.pet ? (
              <>
                <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                  {[
                    { label: locale === "fa" ? "غذا" : "Food", value: workspace.pet.hunger },
                    { label: locale === "fa" ? "شادی" : "Joy", value: workspace.pet.happiness },
                    { label: locale === "fa" ? "انرژی" : "Energy", value: workspace.pet.energy },
                    { label: locale === "fa" ? "پاکی" : "Clean", value: workspace.pet.cleanliness },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <div className="h-1 overflow-hidden rounded-full bg-line-soft">
                        <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500" style={{ width: `${stat.value}%` }} />
                      </div>
                      <p className="mt-1 text-center text-[8px] text-faint">{stat.label}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between text-[9.5px] text-muted">
                  <span>🪙 {localizeDigits(workspace.pet.coins, locale)}</span>
                  <span>{locale === "fa" ? "دوستی" : "Friendship"} {localizeDigits(workspace.pet.friendship, locale)}%</span>
                </div>
              </>
            ) : (
              <p className="mt-2 text-[10px] text-muted">{locale === "fa" ? "یک همراه انتخاب کنید." : "Adopt a companion."}</p>
            )}
          </button>
          ) : null}

          <Card className="p-4">
            <SectionTitle
              title={t("connectedDevices")}
              subtitle={`${localizeDigits(metrics.onlineDevices, locale)} ${t("online")}`}
              icon={<MonitorSmartphone size={14} />}
              action={
                <button onClick={() => onNavigate("devices")} className="text-[10.5px] font-medium text-brand-600 hover:underline">
                  {t("seeAll")}
                </button>
              }
            />
            <div className="mt-3 space-y-2">
              {workspace.devices.map((device) => (
                <div key={device.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2">
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", device.platform === "windows" ? "bg-brand-50 text-brand-600" : "bg-violet-50 text-violet-600")}>
                    {device.platform === "windows" ? <Laptop size={15} /> : <Smartphone size={15} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-ink">{device.name}</p>
                    <p className="truncate text-[9.5px] text-muted">{device.os}</p>
                  </div>
                  <div className="text-end">
                    <span className="inline-flex items-center gap-1 text-[10px] tabular text-ink-soft">
                      <BatteryFull size={12} className={device.battery < 30 ? "text-rose-500" : "text-mint-500"} />
                      {localizeDigits(device.battery, locale)}%
                    </span>
                    <span className="mt-0.5 flex items-center justify-end gap-1 text-[9px] text-faint">
                      <span className={cn("size-1.5 rounded-full", device.status === "online" ? "bg-mint-500" : device.status === "idle" ? "bg-amber-500" : "bg-faint")} />
                      {t(device.status === "online" ? "online" : device.status === "idle" ? "idle" : "offline")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle title={t("cloudStorage")} subtitle={`${workspace.user.plan} · ${localizeDigits(metrics.storageTotalGb, locale)} GB`} icon={<Cloud size={14} />} />
            <div className="mt-3 flex items-center gap-3">
              <Donut value={metrics.storagePct} size={72} stroke={7}>
                <span className="text-center">
                  <span className="block text-[13px] font-semibold leading-none tabular text-ink">{localizeDigits(metrics.storagePct, locale)}%</span>
                  <span className="mt-0.5 block text-[8.5px] text-faint">{t("used")}</span>
                </span>
              </Donut>
              <div className="min-w-0 flex-1 space-y-1.5">
                {[
                  { label: t("documents"), value: 42, color: "bg-brand-500" },
                  { label: locale === "fa" ? "تصاویر" : "Photos", value: 54, color: "bg-violet-500" },
                  { label: locale === "fa" ? "پشتیبان" : "Backups", value: 43, color: "bg-mint-500" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <span className={cn("size-1.5 rounded-full", item.color)} />
                    <span className="flex-1 truncate text-[10px] text-muted">{item.label}</span>
                    <span className="text-[10px] tabular text-ink-soft">{localizeDigits(item.value, locale)} GB</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-canvas/70 px-2.5 py-1.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
                <FolderSync size={11} className="text-brand-500" /> {t("syncedJustNow")}
              </span>
              <span className="text-[10px] tabular text-faint">
                {localizeDigits(metrics.storageUsedGb, locale)} / {localizeDigits(metrics.storageTotalGb, locale)} GB
              </span>
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle title={t("quickActions")} icon={<Sparkles size={14} />} />
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {[
                { label: t("newNote"), icon: NotebookPen, action: () => onNavigate("notes") },
                { label: t("upload"), icon: Upload, action: () => onNavigate("files") },
                { label: t("addEvent"), icon: CalendarDays, action: () => onNavigate("calendar") },
                { label: t("syncNow"), icon: RefreshCw, action: () => void run("syncDevices") },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={item.action}
                  className="group flex flex-col items-start gap-1.5 rounded-xl border border-line bg-white p-2.5 transition hover:border-brand-200 hover:bg-brand-50/40"
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-canvas text-ink-soft transition group-hover:bg-white group-hover:text-brand-600">
                    <item.icon size={13} />
                  </span>
                  <span className="text-[10.5px] font-medium text-ink">{item.label}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle
              title={t("recentActivity")}
              icon={<ArrowUpRight size={14} />}
              action={<span className="text-[9.5px] text-faint">{formatTime(new Date().toISOString(), locale)}</span>}
            />
            <div className="mt-3 space-y-2.5">
              {workspace.activities.slice(0, 4).map((activity, index) => (
                <div key={activity.id} className="relative flex gap-2.5 ps-0.5">
                  <span className="relative mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-canvas text-[8px] font-semibold text-muted ring-1 ring-line">
                    {localizeDigits(index + 1, locale)}
                  </span>
                  <div className="min-w-0 flex-1 border-b border-line-soft pb-2 last:border-0 last:pb-0">
                    <p className="text-[11px] leading-snug text-ink-soft">{activity.title}</p>
                    <p className="mt-0.5 text-[9.5px] text-faint">{relativeTime(activity.createdAt, locale)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white/60 px-3.5 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] text-muted">
          <OrbitMark size={14} /> ORBIT 3.0.4 · {workspace.user.plan}
        </span>
        <div className="flex items-center gap-3 text-[10px] text-faint">
          <span className="inline-flex items-center gap-1"><CloudSun size={11} /> {t("weatherCity")}</span>
          <span className="inline-flex items-center gap-1"><HardDrive size={11} /> {localizeDigits(metrics.storagePct, locale)}% {t("used")}</span>
          <span className="inline-flex items-center gap-1"><Avatar name={workspace.user.name} size={14} /> {workspace.user.email}</span>
        </div>
        <span className="text-[10px] text-faint">{seriesValues.length} {locale === "fa" ? "ماه تحلیل" : "months analyzed"}</span>
      </footer>
    </div>
  );
}

function StatTile({
  icon,
  tint,
  label,
  value,
  hint,
  progress,
  tone = "blue",
  delta,
  onClick,
}: {
  icon: React.ReactNode;
  tint: string;
  label: string;
  value: string;
  hint: string;
  progress: number;
  tone?: "blue" | "violet" | "mint" | "amber";
  delta?: number;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group rounded-2xl border border-line bg-white p-3.5 text-start shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
    >
      <div className="flex items-start justify-between gap-2">
        <span className={cn("grid size-8 place-items-center rounded-[10px]", tint)}>{icon}</span>
        {typeof delta === "number" ? (
          <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-medium", delta > 0 ? "bg-rose-50 text-rose-500" : "bg-mint-50 text-mint-500")}>
            {delta > 0 ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
            {Math.abs(delta)}%
          </span>
        ) : (
          <ArrowUpRight size={13} className="text-faint transition group-hover:text-brand-500" />
        )}
      </div>
      <p className="mt-2.5 text-[10px] uppercase tracking-[0.1em] text-faint">{label}</p>
      <p className="mt-0.5 truncate text-[16px] font-semibold leading-tight tabular text-ink">{value}</p>
      <p className="mt-0.5 truncate text-[10px] text-muted">{hint}</p>
      <Progress value={progress} tone={tone} height="h-1" className="mt-2" />
    </button>
  );
}
