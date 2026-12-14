"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryFull,
  Check,
  Cloud,
  Cpu,
  Database,
  FileText,
  Gauge,
  Globe2,
  HardDrive,
  Laptop,
  Loader2,
  LogOut,
  Mail,
  MessageSquareText,
  Moon,
  MonitorSmartphone,
  Palette,
  Plus,
  RefreshCw,
  Send,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  Wifi,
  WifiOff,
} from "lucide-react";
import { OrbitMark } from "@/components/brand";
import { useOrbit } from "@/components/orbit-provider";
import {
  Avatar,
  Button,
  Card,
  Donut,
  Field,
  Modal,
  Pill,
  Progress,
  SectionTitle,
  Toggle,
  cn,
  inputClass,
} from "@/components/ui";
import { formatDate, formatMoney, localizeDigits, relativeTime } from "@/lib/i18n";
import { formatJalali } from "@/lib/jalali";
import { IRAN_CITIES, formatTehranTime } from "@/lib/iran";
import type { WidgetKey } from "@/lib/types";

const WIDGET_LABELS: Array<{ key: WidgetKey; fa: string; en: string }> = [
  { key: "clock", fa: "ساعت تهران", en: "Tehran clock" },
  { key: "calendar", fa: "تقویم شمسی", en: "Jalali calendar" },
  { key: "weather", fa: "آب‌وهوا", en: "Weather" },
  { key: "market", fa: "دلار و طلا", en: "USD & gold" },
  { key: "crypto", fa: "بیت‌کوین", en: "Bitcoin" },
  { key: "pet", fa: "وضعیت حیوان", en: "Pet status" },
  { key: "tasks", fa: "کارهای روزانه", en: "Daily tasks" },
  { key: "storage", fa: "فضای ذخیره‌سازی", en: "Storage" },
  { key: "battery", fa: "باتری", en: "Battery" },
  { key: "notes", fa: "یادداشت‌های اخیر", en: "Recent notes" },
];

/* ------------------------------ ASSISTANT ------------------------------ */

export function AssistantModule() {
  const { workspace, t, locale, run, setWorkspace } = useOrbit();
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [optimistic, setOptimistic] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);

  const messages = workspace.messages;

  useEffect(() => {
    if (scroller.current) {
      scroller.current.scrollTop = scroller.current.scrollHeight;
    }
  }, [messages.length, thinking, optimistic]);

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
      /* keep the conversation usable if the network blips */
    } finally {
      setThinking(false);
      setOptimistic(null);
    }
  };

  const contextItems = [
    { icon: FileText, label: t("navNotes"), value: localizeDigits(workspace.notes.length, locale) },
    { icon: Database, label: t("navFiles"), value: localizeDigits(workspace.files.length, locale) },
    { icon: Gauge, label: t("navFinance"), value: formatMoney(workspace.transactions.filter((tx) => tx.direction === "out").reduce((sum, tx) => sum + tx.amountCents, 0), locale, true) },
    { icon: MonitorSmartphone, label: t("navDevices"), value: localizeDigits(workspace.devices.length, locale) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <span className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white"><Sparkles size={16} /></span>
            {t("aiTitle")}
          </h2>
          <p className="mt-1 text-[12px] text-muted">{t("assistantSubtitle")}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void run("clearChat")}>
          <Trash2 size={13} /> {t("clearChat")}
        </Button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_310px]">
        <Card className="flex h-[calc(100dvh-290px)] min-h-[440px] flex-col overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="relative grid size-8 place-items-center rounded-xl bg-gradient-to-br from-navy-900 to-navy-700 text-white">
                <OrbitMark size={17} variant="white" />
                <span className="absolute -bottom-0.5 -end-0.5 size-2.5 rounded-full border-2 border-white bg-mint-500" />
              </span>
              <div>
                <p className="text-[12px] font-semibold text-ink">ORBIT Assistant</p>
                <p className="text-[9.5px] text-muted">Context aware · {localizeDigits(workspace.devices.filter((d) => d.status === "online").length, locale)} {t("online")}</p>
              </div>
            </div>
            <Pill tone="violet"><Sparkles size={9} /> Pro</Pill>
          </div>

          <div ref={scroller} className="thin-scroll flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-white to-canvas/40 p-4">
            {messages.map((message) => (
              <div key={message.id} className={cn("flex gap-2.5", message.role === "user" ? "flex-row-reverse" : "")}>
                {message.role === "assistant" ? (
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-navy-900 text-white"><OrbitMark size={15} variant="white" /></span>
                ) : (
                  <Avatar name={workspace.user.name} size={28} />
                )}
                <div className={cn("max-w-[78%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed shadow-sm", message.role === "user" ? "rounded-te-md bg-navy-900 text-white" : "rounded-ts-md border border-line bg-white text-ink-soft")}>
                  <p className="whitespace-pre-line">{message.content}</p>
                  <p className={cn("mt-1.5 text-[9px]", message.role === "user" ? "text-white/40" : "text-faint")}>
                    {relativeTime(message.createdAt, locale)}
                  </p>
                </div>
              </div>
            ))}
            {optimistic ? (
              <div className="flex flex-row-reverse gap-2.5">
                <Avatar name={workspace.user.name} size={28} />
                <div className="max-w-[78%] rounded-2xl rounded-te-md bg-navy-900 px-3.5 py-2.5 text-[12px] leading-relaxed text-white opacity-70">
                  {optimistic}
                </div>
              </div>
            ) : null}
            {thinking ? (
              <div className="flex gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-navy-900 text-white"><OrbitMark size={15} variant="white" /></span>
                <div className="flex items-center gap-2 rounded-2xl rounded-ts-md border border-line bg-white px-3.5 py-2.5">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((dot) => (
                      <span key={dot} className="size-1.5 animate-bounce rounded-full bg-brand-400" style={{ animationDelay: `${dot * 120}ms` }} />
                    ))}
                  </span>
                  <span className="text-[11px] text-muted">{t("thinking")}</span>
                </div>
              </div>
            ) : null}
          </div>

          <div className="border-t border-line bg-white p-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {[t("suggestion1"), t("suggestion2"), t("suggestion3"), t("suggestion4")].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => void send(suggestion)}
                  disabled={thinking}
                  className="rounded-full border border-line bg-canvas/60 px-2.5 py-1 text-[10px] text-ink-soft transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send(draft);
              }}
              className="flex items-center gap-2 rounded-xl border border-line bg-canvas/50 p-1.5 ps-3 transition focus-within:border-brand-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-500/10"
            >
              <Sparkles size={14} className="text-violet-500" />
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t("askAnything")}
                className="h-8 min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-faint"
              />
              <Button type="submit" size="sm" disabled={thinking || !draft.trim()} className="rounded-lg">
                {thinking ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              </Button>
            </form>
            <p className="mt-1.5 text-center text-[9px] text-faint">
              {locale === "fa" ? "اوربیت از داده‌های فضای کاری شما استفاده می‌کند." : "ORBIT answers from your own workspace data. Nothing leaves your account."}
            </p>
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <SectionTitle title={t("orbMemory")} subtitle="Live workspace signals" icon={<Database size={14} />} />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {contextItems.map((item) => (
                <div key={item.label} className="rounded-xl border border-line bg-canvas/50 p-2.5">
                  <item.icon size={13} className="text-brand-500" />
                  <p className="mt-1.5 text-[13px] font-semibold tabular text-ink">{item.value}</p>
                  <p className="text-[9.5px] text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle title={t("suggestions")} icon={<Sparkles size={14} />} />
            <div className="mt-2.5 space-y-1.5">
              {[t("suggestion1"), t("suggestion2"), t("suggestion3"), t("suggestion4")].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => void send(suggestion)}
                  className="flex w-full items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-2 text-start text-[11px] text-ink-soft transition hover:border-brand-200 hover:bg-brand-50/40 hover:text-brand-600"
                >
                  <span className="grid size-5 place-items-center rounded-md bg-brand-50 text-brand-500"><MessageSquareText size={11} /></span>
                  <span className="flex-1 truncate">{suggestion}</span>
                  <ArrowRight size={11} className="text-faint rtl:rotate-180" />
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle title={t("connectedDevices")} icon={<MonitorSmartphone size={14} />} />
            <div className="mt-2.5 space-y-1.5">
              {workspace.devices.map((device) => (
                <div key={device.id} className="flex items-center gap-2 text-[10.5px]">
                  <span className={cn("size-1.5 rounded-full", device.status === "online" ? "bg-mint-500" : "bg-amber-500")} />
                  <span className="flex-1 truncate text-ink-soft">{device.name}</span>
                  <span className="text-faint">{localizeDigits(device.battery, locale)}%</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- DEVICES ------------------------------- */

export function DevicesModule() {
  const { workspace, t, locale, metrics, run, pending } = useOrbit();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", platform: "android" });

  const syncable = [
    { label: t("navNotes"), value: workspace.notes.length },
    { label: t("navFiles"), value: workspace.files.length },
    { label: t("navCalendar"), value: workspace.events.length },
    { label: t("navFinance"), value: workspace.transactions.length },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-navy-900">{t("navDevices")}</h2>
          <p className="mt-0.5 text-[12px] text-muted">{t("devicesSubtitle")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
            <Plus size={13} /> {t("add")}
          </Button>
          <Button size="sm" onClick={() => void run("syncDevices")} disabled={pending}>
            <RefreshCw size={13} className={pending ? "animate-spin" : ""} /> {t("syncNow")}
          </Button>
        </div>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-mint-50 text-mint-500"><Wifi size={18} /></span>
          <div>
            <p className="text-[13px] font-semibold text-ink">{t("crossDeviceSync")}</p>
            <p className="text-[11px] text-muted">
              {localizeDigits(metrics.onlineDevices, locale)} / {localizeDigits(workspace.devices.length, locale)} {t("online")} · {t("syncComplete")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {syncable.map((item) => (
              <span key={item.label} className="rounded-lg border border-line bg-canvas/60 px-2 py-1 text-[10px] text-muted">
                {item.label} <span className="font-semibold tabular text-ink">{localizeDigits(item.value, locale)}</span>
              </span>
            ))}
          </div>
          <Toggle checked={workspace.prefs.sync} onChange={(value) => void run("updatePrefs", { sync: value })} label={t("crossDeviceSync")} />
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {workspace.devices.map((device) => (
          <Card key={device.id} className="overflow-hidden p-0">
            <div className={cn("relative overflow-hidden px-4 py-3.5 text-white", device.platform === "windows" ? "bg-gradient-to-br from-navy-900 to-navy-700" : "bg-gradient-to-br from-brand-600 to-violet-600")}>
              <div className="pointer-events-none absolute -end-8 -top-10 size-28 rounded-full bg-white/15 blur-2xl" />
              <div className="relative flex items-start justify-between">
                <span className="grid size-9 place-items-center rounded-xl bg-white/12 ring-1 ring-white/15">
                  {device.platform === "windows" ? <Laptop size={18} /> : <Smartphone size={18} />}
                </span>
                <div className="flex flex-col items-end gap-1">
                  <Pill tone="dark">{device.platform === "windows" ? "Windows 11" : "Android"}</Pill>
                  {device.isCurrent ? <Pill tone="dark">{t("currentDevice")}</Pill> : null}
                </div>
              </div>
              <p className="relative mt-2.5 text-[13.5px] font-semibold">{device.name}</p>
              <p className="relative text-[10px] text-white/60">{device.os}</p>
            </div>
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] text-muted">
                  {device.status === "online" ? <Wifi size={12} className="text-mint-500" /> : <WifiOff size={12} className="text-amber-500" />}
                  {t(device.status === "online" ? "online" : device.status === "idle" ? "idle" : "offline")}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10.5px] tabular text-ink-soft">
                  <BatteryFull size={13} className={device.battery < 30 ? "text-rose-500" : "text-mint-500"} />
                  {localizeDigits(device.battery, locale)}%
                </span>
              </div>
              <div>
                <div className="flex items-center justify-between text-[10px] text-muted">
                  <span>{t("deviceStorage")}</span>
                  <span className="tabular">{localizeDigits(device.storageUsedGb, locale)} / {localizeDigits(device.storageTotalGb, locale)} GB</span>
                </div>
                <Progress value={(device.storageUsedGb / device.storageTotalGb) * 100} tone={device.platform === "windows" ? "blue" : "violet"} className="mt-1.5" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-canvas/70 px-2.5 py-1.5">
                <span className="text-[9.5px] text-faint">{t("lastSync")}</span>
                <span className="text-[9.5px] text-ink-soft">{relativeTime(device.lastSyncAt, locale)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" className="flex-1" onClick={() => void run("syncDevices")} disabled={pending}>
                  <RefreshCw size={12} className={pending ? "animate-spin" : ""} /> {t("syncNow")}
                </Button>
                <Button variant="ghost" size="sm" className="text-[11px]">
                  <ShieldCheck size={12} /> {t("connected")}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <SectionTitle title={t("syncComplete")} subtitle={t("crossDeviceSync")} icon={<Cloud size={14} />} />
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {workspace.activities.slice(0, 4).map((activity) => (
            <div key={activity.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2.5">
              <span className="grid size-7 place-items-center rounded-lg bg-mint-50 text-mint-500"><Check size={13} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] text-ink-soft">{activity.title}</p>
                <p className="text-[9.5px] text-faint">{relativeTime(activity.createdAt, locale)}</p>
              </div>
              <ArrowUpRight size={12} className="text-faint" />
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${t("add")} ${t("navDevices").toLowerCase()}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>{t("cancel")}</Button>
            <Button
              onClick={async () => {
                if (!draft.name.trim()) return;
                await run("addDevice", draft);
                setDraft({ name: "", platform: "android" });
                setModalOpen(false);
              }}
              disabled={pending}
            >
              {t("add")}
            </Button>
          </>
        }
      >
        <Field label={t("name")}>
          <input autoFocus value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className={inputClass} placeholder="Pixel 10 Pro" />
        </Field>
        <Field label={t("platforms")}>
          <select value={draft.platform} onChange={(event) => setDraft({ ...draft, platform: event.target.value })} className={inputClass}>
            <option value="android">Android</option>
            <option value="windows">Windows</option>
          </select>
        </Field>
      </Modal>
    </div>
  );
}

/* ------------------------------- SETTINGS ------------------------------- */

type SettingsTab = "general" | "appearance" | "account" | "security";

export function SettingsModule({ onSignOut }: { onSignOut: () => void }) {
  const { workspace, t, locale, run, setLocale, pending } = useOrbit();
  const prefs = workspace.prefs;
  const [tab, setTab] = useState<SettingsTab>("general");

  const update = (payload: Record<string, unknown>) => void run("updatePrefs", payload);

  const tabs: Array<{ key: SettingsTab; label: string; icon: typeof Cpu }> = [
    { key: "general", label: t("general"), icon: Cpu },
    { key: "appearance", label: t("appearance"), icon: Palette },
    { key: "account", label: t("account"), icon: UserRound },
    { key: "security", label: t("security"), icon: Shield },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-navy-900">{t("navSettings")}</h2>
        <p className="mt-0.5 text-[12px] text-muted">{t("settingsSubtitle")}</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)]">
        <Card className="h-fit p-2">
          {tabs.map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[12px] transition",
                tab === item.key ? "bg-brand-50 font-medium text-brand-600" : "text-ink-soft hover:bg-canvas",
              )}
            >
              <item.icon size={15} /> {item.label}
            </button>
          ))}
          <div className="mt-2 rounded-xl bg-canvas/70 p-2.5">
            <p className="text-[9.5px] uppercase tracking-[0.12em] text-faint">{t("appVersion")}</p>
            <p className="mt-0.5 text-[11px] font-medium text-ink">ORBIT 3.0.4 · Windows</p>
            <div className="mt-1.5 flex items-center gap-1 text-[9.5px] text-mint-500"><Check size={10} /> {t("syncedJustNow")}</div>
          </div>
        </Card>

        <div className="space-y-4">
          {tab === "general" ? (
            <>
              <Card className="p-4 lg:p-5">
                <SectionTitle title={locale === "fa" ? "تنظیمات ایران" : "Iranian settings"} subtitle={locale === "fa" ? "تقویم، ارز و شهر پیش‌فرض" : "Calendar, currency and default city"} icon={<Globe2 size={14} />} />
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <Field label={locale === "fa" ? "تقویم" : "Calendar"}>
                    <select value={prefs.calendarSystem} onChange={(event) => update({ calendarSystem: event.target.value })} className={inputClass}>
                      <option value="jalali">{locale === "fa" ? "هجری شمسی" : "Jalali (Solar Hijri)"}</option>
                      <option value="gregorian">{locale === "fa" ? "میلادی" : "Gregorian"}</option>
                    </select>
                  </Field>
                  <Field label={locale === "fa" ? "واحد پول" : "Currency unit"}>
                    <select value={prefs.currency} onChange={(event) => update({ currency: event.target.value })} className={inputClass}>
                      <option value="toman">{locale === "fa" ? "تومان" : "Toman"}</option>
                      <option value="rial">{locale === "fa" ? "ریال" : "Rial"}</option>
                    </select>
                  </Field>
                  <Field label={locale === "fa" ? "شهر آب‌وهوا" : "Weather city"}>
                    <select value={prefs.city} onChange={(event) => update({ city: event.target.value })} className={inputClass}>
                      {IRAN_CITIES.map((city) => <option key={city.key} value={city.key}>{locale === "fa" ? city.fa : city.en}</option>)}
                    </select>
                  </Field>
                </div>
                <div className="mt-3 rounded-xl bg-canvas/60 px-3 py-2 text-[10px] text-muted">
                  <span className="font-medium text-ink-soft">{locale === "fa" ? "همین حالا در تهران:" : "Tehran right now:"}</span>{" "}
                  {formatTehranTime(new Date(), locale, true)} · {formatJalali(new Date(), locale)} · Asia/Tehran
                </div>
              </Card>

              <Card className="p-4 lg:p-5">
                <SectionTitle title={locale === "fa" ? "ویجت‌های داشبورد" : "Dashboard widgets"} subtitle={locale === "fa" ? "نمایش، ترتیب و شخصی‌سازی" : "Show, reorder and personalize"} icon={<Palette size={14} />} />
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {WIDGET_LABELS.map((widget) => {
                    const enabled = prefs.widgets.includes(widget.key);
                    return (
                      <button
                        key={widget.key}
                        onClick={() => update({ widgets: enabled ? prefs.widgets.filter((item) => item !== widget.key) : [...prefs.widgets, widget.key] })}
                        className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px]", enabled ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-muted")}
                      >
                        <span className={cn("grid size-3.5 place-items-center rounded-full", enabled ? "bg-brand-500 text-white" : "bg-line")}>{enabled ? <Check size={8} /> : null}</span>
                        {locale === "fa" ? widget.fa : widget.en}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 space-y-1">
                  {prefs.widgets.map((key, index) => (
                    <div key={key} className="flex items-center gap-2 rounded-lg border border-line bg-white px-2 py-1 text-[10.5px]">
                      <span className="text-faint">{index + 1}</span>
                      <span className="flex-1 text-ink-soft">{(() => { const item = WIDGET_LABELS.find((widget) => widget.key === key); return item ? (locale === "fa" ? item.fa : item.en) : key; })()}</span>
                      <button onClick={() => { const next = [...prefs.widgets]; if (index > 0) { [next[index - 1], next[index]] = [next[index], next[index - 1]]; update({ widgets: next }); } }} aria-label="move up" className="rounded px-1 text-faint hover:text-brand-600">↑</button>
                      <button onClick={() => update({ widgets: prefs.widgets.filter((item) => item !== key) })} aria-label="remove" className="rounded px-1 text-faint hover:text-rose-500">✕</button>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4 lg:p-5">
                <SectionTitle title={t("language")} subtitle={t("persian") + " · English"} icon={<Globe2 size={14} />} />
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(["en", "fa"] as const).map((code) => (
                    <button
                      key={code}
                      onClick={() => setLocale(code)}
                      className={cn(
                        "flex items-center justify-between rounded-xl border px-3 py-2.5 text-start transition",
                        locale === code ? "border-brand-300 bg-brand-50/70" : "border-line bg-white hover:border-brand-200",
                      )}
                    >
                      <div>
                        <p className={cn("text-[12px] font-medium", locale === code ? "text-brand-600" : "text-ink")}>
                          {code === "en" ? "English" : "فارسی"}
                        </p>
                        <p className={cn("text-[10px] text-muted", code === "fa" && "font-fa")} dir={code === "fa" ? "rtl" : "ltr"}>
                          {code === "en" ? "Left to right · Inter" : "راست به چپ · وزیرمتن"}
                        </p>
                      </div>
                      <span className={cn("grid size-5 place-items-center rounded-full border", locale === code ? "border-brand-500 bg-brand-500 text-white" : "border-line text-transparent")}>
                        <Check size={11} strokeWidth={3} />
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <Field label={t("startWeek")}>
                    <select value={prefs.weekStart} onChange={(event) => update({ weekStart: event.target.value })} className={inputClass}>
                      <option value="mon">{t("monday")}</option>
                      <option value="sun">{t("sunday")}</option>
                    </select>
                  </Field>
                  <Field label={t("timeZone")}>
                    <input readOnly value="Asia/Tehran · GMT+3:30" className={cn(inputClass, "text-muted")} />
                  </Field>
                </div>
              </Card>

              <Card className="p-4 lg:p-5">
                <SectionTitle title={t("preferences")} icon={<Cpu size={14} />} />
                <div className="mt-2 divide-y divide-line-soft">
                  <SettingRow label={t("navNotifications")} hint={t("weeklyReport")} checked={prefs.notifications} onChange={(value) => update({ notifications: value })} />
                  <SettingRow label={t("quietHours")} hint="22:00 — 07:00" checked={prefs.quietHours} onChange={(value) => update({ quietHours: value })} />
                  <SettingRow label={t("syncAcrossDevices")} hint={`${workspace.devices.length} ${t("platforms")}`} checked={prefs.sync} onChange={(value) => update({ sync: value })} />
                </div>
              </Card>
            </>
          ) : null}

          {tab === "appearance" ? (
            <Card className="p-4 lg:p-5">
              <SectionTitle title={t("appearance")} subtitle={t("theme")} icon={<Palette size={14} />} />
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {([
                  { key: "light", label: t("light"), icon: Sun },
                  { key: "dark", label: t("dark"), icon: Moon },
                  { key: "system", label: t("system"), icon: MonitorSmartphone },
                ] as const).map((theme) => (
                  <button
                    key={theme.key}
                    onClick={() => update({ theme: theme.key })}
                    className={cn(
                      "rounded-xl border p-3 text-start transition",
                      prefs.theme === theme.key ? "border-brand-300 bg-brand-50/60" : "border-line bg-white hover:border-brand-200",
                    )}
                  >
                    <theme.icon size={16} className={prefs.theme === theme.key ? "text-brand-600" : "text-muted"} />
                    <p className="mt-2 text-[12px] font-medium text-ink">{theme.label}</p>
                    <div className={cn("mt-2 h-8 rounded-lg border", theme.key === "dark" ? "border-navy-700 bg-navy-900" : theme.key === "system" ? "border-line bg-gradient-to-r from-white to-navy-900" : "border-line bg-white")}>
                      <div className={cn("m-1 h-1.5 w-2/3 rounded-full", theme.key === "dark" ? "bg-white/20" : "bg-line")} />
                      <div className={cn("mx-1 h-1 w-1/2 rounded-full", theme.key === "dark" ? "bg-white/10" : "bg-canvas")} />
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <p className="text-[11px] font-medium text-ink">{t("accent")}</p>
                <div className="mt-2 flex gap-2">
                  {([
                    { key: "blue", label: t("blue"), className: "bg-brand-500" },
                    { key: "violet", label: t("violet"), className: "bg-violet-500" },
                  ] as const).map((accent) => (
                    <button
                      key={accent.key}
                      onClick={() => update({ accent: accent.key })}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border px-3 py-2 text-[11.5px] transition",
                        prefs.accent === accent.key ? "border-brand-300 bg-brand-50/60 text-ink" : "border-line bg-white text-muted hover:border-brand-200",
                      )}
                    >
                      <span className={cn("size-3 rounded-full", accent.className)} /> {accent.label}
                      {prefs.accent === accent.key ? <Check size={11} className="text-brand-600" /> : null}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-line bg-canvas/60 p-3">
                <p className="text-[10.5px] font-medium text-ink">{t("typography")}</p>
                <p className="mt-1 text-[15px] font-semibold tracking-[-0.02em] text-navy-900">Inter · Vazirmatn</p>
                <p className="text-[10.5px] text-muted">{locale === "fa" ? "خوانایی بالا برای فارسی و انگلیسی" : "Excellent Persian and English support"}</p>
              </div>
            </Card>
          ) : null}

          {tab === "account" ? (
            <Card className="p-4 lg:p-5">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar name={workspace.user.name} size={54} status />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-ink">{workspace.user.name}</p>
                  <p className="text-[11.5px] text-muted">{workspace.user.role} · {workspace.user.plan}</p>
                </div>
                <Pill tone="violet">Pro</Pill>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Field label={t("email")}>
                  <div className="relative">
                    <Mail size={13} className="absolute start-3 top-1/2 -translate-y-1/2 text-faint" />
                    <input readOnly value={workspace.user.email} className={cn(inputClass, "ps-8 text-muted")} />
                  </div>
                </Field>
                <Field label={t("fullName")}>
                  <input readOnly value={workspace.user.name} className={cn(inputClass, "text-muted")} />
                </Field>
                <Field label={t("memberSince")}>
                  <input readOnly value={formatDate(workspace.user.joinedAt, locale, { month: "long", year: "numeric" })} className={cn(inputClass, "text-muted")} />
                </Field>
                <Field label={t("storage")}>
                  <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas/60 px-3 py-2.5">
                    <Progress value={(workspace.user.storageUsedGb / workspace.user.storageTotalGb) * 100} className="flex-1" />
                    <span className="text-[10.5px] tabular text-muted">{localizeDigits(workspace.user.storageUsedGb, locale)} GB</span>
                  </div>
                </Field>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <Button variant="secondary" size="sm" onClick={() => update({ locale })} disabled={pending}>
                  <Check size={12} /> {t("saveChanges")}
                </Button>
                <Button variant="ghost" size="sm" className="text-rose-500 hover:bg-rose-50" onClick={onSignOut}>
                  <LogOut size={12} /> {t("signOut")}
                </Button>
              </div>
            </Card>
          ) : null}

          {tab === "security" ? (
            <>
              <Card className="p-4 lg:p-5">
                <SectionTitle title={t("security")} icon={<Shield size={14} />} />
                <div className="mt-2 divide-y divide-line-soft">
                  <SettingRow label={t("twoFactor")} hint="Authenticator app" checked={prefs.twoFactor} onChange={(value) => update({ twoFactor: value })} />
                  <SettingRow label={t("quietHours")} hint="Notifications paused" checked={prefs.quietHours} onChange={(value) => update({ quietHours: value })} />
                </div>
              </Card>
              <Card className="p-4 lg:p-5">
                <SectionTitle title={t("navDevices")} subtitle={t("connectedDevices")} icon={<MonitorSmartphone size={14} />} />
                <div className="mt-3 space-y-2">
                  {workspace.devices.map((device) => (
                    <div key={device.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2.5">
                      <span className="grid size-8 place-items-center rounded-lg bg-canvas text-ink-soft">
                        {device.platform === "windows" ? <Laptop size={15} /> : <Smartphone size={15} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-medium text-ink">{device.name}</p>
                        <p className="text-[9.5px] text-faint">{device.os} · {t("lastSync")} {relativeTime(device.lastSyncAt, locale)}</p>
                      </div>
                      <Pill tone={device.status === "online" ? "mint" : "amber"}>{t(device.status === "online" ? "online" : "idle")}</Pill>
                    </div>
                  ))}
                </div>
              </Card>
              <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl bg-mint-50 text-mint-500"><ShieldCheck size={16} /></span>
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink"><HardDrive size={12} /> {t("storage")} · ORBIT Cloud</p>
                    <p className="text-[10px] text-muted">AES-256 at rest · TLS 1.3 in transit</p>
                  </div>
                </div>
                <Pill tone="mint">{t("connected")}</Pill>
              </Card>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SettingRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-ink">{label}</p>
        <p className="mt-0.5 truncate text-[10px] text-muted">{hint}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}
