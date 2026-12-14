"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  Bitcoin,
  CalendarDays,
  Check,
  Clipboard,
  Copy,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  Files,
  Fingerprint,
  FolderKanban,
  Gauge,
  Globe2,
  HardDrive,
  History,
  Laptop,
  Link2,
  Loader2,
  Lock,
  LockKeyhole,
  MemoryStick,
  Monitor,
  MonitorSmartphone,
  Network,
  Orbit,
  PawPrint,
  Plus,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  TrendingUp,
  Unplug,
  Wallet,
  Wifi,
} from "lucide-react";
import { useOrbit } from "@/components/orbit-provider";
import { Button, Card, Field, Pill, Progress, SectionTitle, Sparkline, cn, inputClass } from "@/components/ui";
import { formatJalali } from "@/lib/jalali";
import { faNum, formatTehranTime } from "@/lib/iran";
import { formatDate, localizeDigits } from "@/lib/i18n";
import type { RadarHost } from "@/lib/radar";
import type { AndroidScreen } from "@/components/android/nav";
import type { DeskView } from "@/components/desktop/nav";

/* --------------------------------- RADAR --------------------------------- */

type ClientRadar = {
  userAgent: string;
  platform: string;
  language: string;
  screen: string;
  viewport: string;
  dpr: number;
  cores: number | null;
  memoryGb: number | null;
  connection: string | null;
  battery: { level: number; charging: boolean } | null;
  storage: { usage: number; quota: number } | null;
  online: boolean;
  touch: boolean;
};

export function RadarView() {
  const { t, locale } = useOrbit();
  const [host, setHost] = useState<RadarHost | null>(null);
  const [loading, setLoading] = useState(true);
  const [client, setClient] = useState<ClientRadar | null>(null);
  const [samples, setSamples] = useState<number[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/radar", { cache: "no-store" });
      const payload = (await response.json()) as { ok: boolean; host?: RadarHost };
      if (payload.ok && payload.host) {
        setHost(payload.host);
        setSamples((prev) => [...prev.slice(-19), payload.host!.cpuUsagePct]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    const interval = setInterval(() => void load(), 20_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { effectiveType?: string; downlink?: number };
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
    };
    const base: ClientRadar = {
      userAgent: navigator.userAgent,
      platform: (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || "unknown",
      language: navigator.language,
      screen: `${window.screen.width} × ${window.screen.height}`,
      viewport: `${window.innerWidth} × ${window.innerHeight}`,
      dpr: window.devicePixelRatio,
      cores: navigator.hardwareConcurrency ?? null,
      memoryGb: nav.deviceMemory ?? null,
      connection: nav.connection?.effectiveType ?? null,
      battery: null,
      storage: null,
      online: navigator.onLine,
      touch: navigator.maxTouchPoints > 0,
    };
    setClient(base);
    nav.getBattery?.().then((battery) => {
      setClient((prev) => (prev ? { ...prev, battery: { level: Math.round(battery.level * 100), charging: battery.charging } } : prev));
    }).catch(() => undefined);
    if (navigator.storage?.estimate) {
      navigator.storage.estimate().then((estimate) => {
        setClient((prev) => (prev ? { ...prev, storage: { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 } } : prev));
      }).catch(() => undefined);
    }
  }, []);

  const fmtGb = (value: number) => `${localizeDigits(value.toFixed(1), locale)} GB`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <Gauge size={18} className="text-brand-600" /> ORBIT Radar
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {locale === "fa" ? "پایش واقعی دستگاه — بدون داده ساختگی" : "Real device monitoring — no simulated specifications"}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> {locale === "fa" ? "نمونه‌برداری" : "Sample now"}
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="p-3.5 md:col-span-2">
          <SectionTitle
            title={locale === "fa" ? "میزبان ORBIT" : "ORBIT host"}
            subtitle={host ? `${host.hostname} · ${host.platform} ${host.release}` : t("loading")}
            icon={<Cpu size={14} />}
            action={<Pill tone="blue">{host ? formatTehranTime(host.sampledAt, locale, true) : "—"}</Pill>}
          />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              { label: locale === "fa" ? "مدل پردازنده" : "CPU model", value: host?.cpuModel ?? "—", icon: Cpu },
              { label: locale === "fa" ? "هسته‌ها" : "CPU cores", value: host ? `${localizeDigits(host.cpuCores, locale)} @ ${localizeDigits(host.cpuSpeedMhz, locale)} MHz` : "—", icon: Activity },
              { label: locale === "fa" ? "معماری" : "Architecture", value: host?.arch ?? "—", icon: Database },
              { label: locale === "fa" ? "مدت روشن‌بودن" : "Uptime", value: host ? `${localizeDigits(host.uptimeHours, locale)} h` : "—", icon: Gauge },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line bg-canvas/40 p-2.5">
                <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.1em] text-faint"><item.icon size={10} /> {item.label}</p>
                <p className="mt-1 break-words text-[11px] font-medium text-ink">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-2.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="inline-flex items-center gap-1 text-muted"><Activity size={11} /> {locale === "fa" ? "مصرف پردازنده" : "CPU usage"}</span>
                <span className="tabular font-semibold text-ink">{host ? localizeDigits(host.cpuUsagePct, locale) : "—"}%</span>
              </div>
              <Progress value={host?.cpuUsagePct ?? 0} tone={(host?.cpuUsagePct ?? 0) > 85 ? "amber" : "blue"} className="mt-1.5" />
              {samples.length > 1 ? <Sparkline values={samples} tone="#2B5FE0" /> : null}
            </div>
            <div className="rounded-xl border border-line p-2.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="inline-flex items-center gap-1 text-muted"><MemoryStick size={11} /> {locale === "fa" ? "حافظه" : "Memory"}</span>
                <span className="tabular font-semibold text-ink">{host ? fmtGb(host.memTotalGb - host.memFreeGb) : "—"} / {host ? fmtGb(host.memTotalGb) : "—"}</span>
              </div>
              <Progress value={host?.memUsedPct ?? 0} tone="violet" className="mt-1.5" />
              <p className="mt-1 text-[9px] text-faint">
                {host ? `${localizeDigits(host.memFreeGb.toFixed(1), locale)} GB ${locale === "fa" ? "آزاد" : "free"}` : ""}
                {host?.disk ? ` · ${locale === "fa" ? "دیسک" : "disk"} ${localizeDigits(host.disk.usedPct, locale)}%` : ""}
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-line p-2.5">
              <p className="flex items-center gap-1.5 text-[10px] text-muted"><HardDrive size={11} /> {locale === "fa" ? "فضای دیسک" : "Disk"}</p>
              {host?.disk ? (
                <>
                  <p className="mt-0.5 text-[11px] font-medium tabular text-ink">{fmtGb(host.disk.freeGb)} {locale === "fa" ? "آزاد از" : "free of"} {fmtGb(host.disk.totalGb)}</p>
                  <Progress value={host.disk.usedPct} tone="mint" height="h-1" className="mt-1.5" />
                </>
              ) : <p className="mt-1 text-[10px] text-faint">{locale === "fa" ? "در دسترس نیست" : "Unavailable"}</p>}
            </div>
            <div className="rounded-xl border border-line p-2.5">
              <p className="flex items-center gap-1.5 text-[10px] text-muted"><Network size={11} /> {locale === "fa" ? "شبکه" : "Network"}</p>
              <p className="mt-0.5 break-words text-[10px] text-ink">
                {(host?.network ?? []).map((entry) => `${entry.name}: ${entry.address}`).join(" · ") || (locale === "fa" ? "رابط خارجی یافت نشد" : "No external interface")}
              </p>
              <p className="mt-1 text-[9px] text-faint">load {host?.loadAvg.map((value) => value.toFixed(2)).join(" / ") ?? "—"} · node {host?.nodeVersion ?? "—"}</p>
            </div>
          </div>
        </Card>

        <Card className="p-3.5">
          <SectionTitle title={locale === "fa" ? "این دستگاه" : "This device"} subtitle={locale === "fa" ? "از Web API مرورگر" : "Measured via browser Web APIs"} icon={<Monitor size={14} />} />
          <div className="mt-2.5 space-y-1.5">
            {[
              { label: locale === "fa" ? "پلتفرم" : "Platform", value: client?.platform ?? "—" },
              { label: locale === "fa" ? "صفحه‌نمایش" : "Screen", value: client ? `${client.screen} (${client.viewport})` : "—" },
              { label: locale === "fa" ? "چگالی پیکسل" : "Pixel ratio", value: client ? `${client.dpr}×` : "—" },
              { label: locale === "fa" ? "هسته‌های منطقی" : "Logical cores", value: client?.cores ? String(client.cores) : (locale === "fa" ? "افشا نشده" : "Not exposed") },
              { label: locale === "fa" ? "حافظه دستگاه" : "Device memory", value: client?.memoryGb ? `${client.memoryGb} GB` : (locale === "fa" ? "افشا نشده" : "Not exposed") },
              { label: locale === "fa" ? "اتصال" : "Connection", value: client?.connection ?? (client?.online ? (locale === "fa" ? "آنلاین" : "online") : (locale === "fa" ? "آفلاین" : "offline")) },
              { label: locale === "fa" ? "زبان" : "Language", value: client?.language ?? "—" },
              { label: locale === "fa" ? "لمس" : "Touch", value: client ? (client.touch ? (locale === "fa" ? "بله" : "yes") : (locale === "fa" ? "خیر" : "no")) : "—" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-2 border-b border-line-soft pb-1 text-[10px] last:border-0">
                <span className="shrink-0 text-muted">{item.label}</span>
                <span className="truncate text-end font-medium text-ink">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <div className="rounded-lg border border-line bg-canvas/50 p-2">
              <p className="flex items-center gap-1 text-[9px] text-muted"><BatteryCharging size={10} /> {locale === "fa" ? "باتری" : "Battery"}</p>
              <p className="mt-0.5 text-[11px] font-semibold tabular text-ink">
                {client?.battery ? `${client.battery.level}% ${client.battery.charging ? "⚡" : ""}` : locale === "fa" ? "افشا نشده" : "Not exposed"}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas/50 p-2">
              <p className="flex items-center gap-1 text-[9px] text-muted"><Database size={10} /> {locale === "fa" ? "Storage API" : "Storage API"}</p>
              <p className="mt-0.5 text-[10px] font-medium text-ink">
                {client?.storage ? `${(client.storage.usage / 1024 ** 2).toFixed(1)} / ${(client.storage.quota / 1024 ** 3).toFixed(1)} GB` : "—"}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[8.5px] leading-relaxed text-faint">
            {locale === "fa"
              ? "مقادیری که مرورگر اجازه دسترسی می‌دهد نمایش داده می‌شود؛ هیچ مشخصات ساختگی تولید نمی‌شود."
              : "Only values the browser exposes are shown. Nothing is invented."}
          </p>
        </Card>
      </div>

      <Card className="p-3">
        <p className="text-[10px] text-muted">
          {host
            ? (locale === "fa"
              ? `آخرین نمونه‌برداری سرور در ${formatTehranTime(host.sampledAt, locale, true)} به وقت تهران.`
              : `Host sampled at ${formatTehranTime(host.sampledAt, locale, true)} Tehran time.`)
            : t("loading")}
        </p>
      </Card>
    </div>
  );
}

/* --------------------------------- VAULT --------------------------------- */

export function VaultView() {
  const { workspace, t, locale, notify } = useOrbit();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState<{ id: string; name: string; content: string } | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", category: "document", content: "", hint: "" });
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState(workspace.vault);

  useEffect(() => setItems(workspace.vault), [workspace.vault]);

  const strength = Math.min(100, password.length * 9 + (/[A-Z]/.test(password) ? 15 : 0) + (/\d/.test(password) ? 15 : 0) + (/[^A-Za-z0-9]/.test(password) ? 20 : 0));

  const call = async (payload: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, password }),
      });
      const data = (await response.json()) as { ok: boolean; error?: string; content?: string; name?: string; id?: string };
      return { data, status: response.status };
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (password.length < 8) { setError(locale === "fa" ? "رمز باید حداقل ۸ کاراکتر باشد." : "Password must be at least 8 characters."); return; }
    if (!draft.name.trim() || !draft.content.trim()) { setError(locale === "fa" ? "نام و محتوا لازم است." : "Name and content are required."); return; }
    const { data } = await call({ op: "add", ...draft });
    if (data.ok) {
      setAddOpen(false);
      setDraft({ name: "", category: "document", content: "", hint: "" });
      notify(locale === "fa" ? "با رمزگذاری ذخیره شد" : "Encrypted and saved");
      const response = await fetch("/api/vault");
      const list = (await response.json()) as { items?: typeof workspace.vault };
      if (list.items) setItems(list.items);
    } else setError(locale === "fa" ? "ذخیره ناموفق بود." : "Could not save.");
  };

  const open = async (id: string) => {
    const { data, status } = await call({ op: "open", id });
    if (data.ok && data.content != null) {
      setUnlocked(true);
      setOpened({ id, name: data.name ?? "", content: data.content });
    } else {
      setError(status === 401 ? (locale === "fa" ? "رمز نادرست است." : "Incorrect password.") : locale === "fa" ? "باز کردن ناموفق بود." : "Could not open item.");
    }
  };

  const remove = async (id: string) => {
    const { data } = await call({ op: "delete", id });
    if (data.ok) setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const exportItem = async (id: string) => {
    if (password.length < 8) { setError(locale === "fa" ? "برای خروجی رمز لازم است." : "Password required to export."); return; }
    const response = await fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op: "export", id, password }),
    });
    if (!response.ok) { setError(locale === "fa" ? "رمز نادرست است." : "Incorrect password."); return; }
    const text = await response.text();
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "orbit-vault-export.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <LockKeyhole size={18} className="text-brand-600" /> ORBIT Vault
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {locale === "fa" ? "گنجینه رمزگذاری‌شده شخصی — رمز شما هرگز ذخیره نمی‌شود" : "Encrypted personal vault — your password is never stored"}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Pill tone={unlocked ? "mint" : "neutral"}>{unlocked ? (locale === "fa" ? "باز" : "Unlocked") : (locale === "fa" ? "قفل" : "Locked")}</Pill>
          <Button variant="secondary" size="sm" onClick={() => { setUnlocked(false); setPassword(""); setOpened(null); }}>
            <Lock size={12} /> {locale === "fa" ? "قفل کردن" : "Lock"}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="h-fit p-3.5">
          <SectionTitle title={locale === "fa" ? "دسترسی امن" : "Secure access"} subtitle="AES-256-GCM · scrypt" icon={<Fingerprint size={14} />} />
          <div className="mt-3 space-y-2">
            <Field label={locale === "fa" ? "رمز گنجینه" : "Vault password"}>
              <div className="relative">
                <Lock size={12} className="absolute start-3 top-1/2 -translate-y-1/2 text-faint" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={cn(inputClass, "ps-8 pe-8")}
                  placeholder="••••••••"
                />
                <button onClick={() => setShowPassword((value) => !value)} className="absolute end-2.5 top-1/2 -translate-y-1/2 text-faint" aria-label="toggle password">
                  {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </Field>
            <div className="flex items-center gap-2">
              <Progress value={strength} tone={strength > 70 ? "mint" : "amber"} height="h-1" />
              <span className="text-[8.5px] text-faint">{locale === "fa" ? "قدرت" : "strength"}</span>
            </div>
            {error ? <p className="rounded-lg bg-rose-50 px-2 py-1 text-[9.5px] text-rose-500">{error}</p> : null}
            <Button size="sm" className="w-full" onClick={() => { setUnlocked(true); setError(null); notify(locale === "fa" ? "گنجینه باز شد" : "Vault unlocked"); }}>
              <ShieldCheck size={13} /> {locale === "fa" ? "باز کردن گنجینه" : "Unlock vault"}
            </Button>
            <Button size="sm" variant="secondary" className="w-full" onClick={() => setAddOpen((value) => !value)} disabled={password.length < 8}>
              <Plus size={13} /> {locale === "fa" ? "افزودن مورد" : "Add item"}
            </Button>
          </div>

          {addOpen ? (
            <div className="mt-3 space-y-2 border-t border-line pt-3">
              <Field label={locale === "fa" ? "نام" : "Name"}>
                <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className={inputClass} placeholder={locale === "fa" ? "پاسپورت / یادداشت" : "Passport / private note"} />
              </Field>
              <Field label={locale === "fa" ? "دسته" : "Category"}>
                <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className={inputClass}>
                  <option value="document">{locale === "fa" ? "سند" : "Document"}</option>
                  <option value="photo">{locale === "fa" ? "تصویر" : "Photo"}</option>
                  <option value="note">{locale === "fa" ? "یادداشت" : "Note"}</option>
                  <option value="credential">{locale === "fa" ? "اطلاعات ورود" : "Credential"}</option>
                  <option value="other">{locale === "fa" ? "سایر" : "Other"}</option>
                </select>
              </Field>
              <Field label={locale === "fa" ? "محتوا (رمزگذاری می‌شود)" : "Content (will be encrypted)"}>
                <textarea rows={4} value={draft.content} onChange={(event) => setDraft({ ...draft, content: event.target.value })} className={cn(inputClass, "resize-none")} />
              </Field>
              <Field label={locale === "fa" ? "راهنما (اختیاری)" : "Hint (optional)"}>
                <input value={draft.hint} onChange={(event) => setDraft({ ...draft, hint: event.target.value })} className={inputClass} placeholder={locale === "fa" ? "بدون رمز" : "No secrets"} />
              </Field>
              <Button size="sm" className="w-full" onClick={() => void save()} disabled={busy}>
                {busy ? <Loader2 size={12} className="animate-spin" /> : <Shield size={12} />} {locale === "fa" ? "رمزگذاری و ذخیره" : "Encrypt & save"}
              </Button>
            </div>
          ) : null}
        </Card>

        <div className="space-y-3">
          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "موارد گنجینه" : "Vault items"} subtitle={`${localizeDigits(items.length, locale)} ${locale === "fa" ? "مورد رمزگذاری‌شده" : "encrypted items"}`} icon={<Database size={14} />} />
            <div className="mt-2 space-y-1.5">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-2 rounded-xl border border-line bg-white p-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-navy-900/5 text-navy-800"><Lock size={13} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-ink">{item.name}</p>
                    <p className="text-[9px] text-faint">
                      {item.category} · {localizeDigits(item.sizeBytes, locale)} B · {formatJalali(item.createdAt, locale, { short: true })}
                      {item.hint ? ` · ${item.hint}` : ""}
                    </p>
                  </div>
                  <button onClick={() => void open(item.id)} disabled={busy} className="rounded-md border border-line px-1.5 py-1 text-[9px] text-ink-soft hover:border-brand-200 hover:text-brand-600">
                    {locale === "fa" ? "باز کردن" : "Open"}
                  </button>
                  <button onClick={() => void exportItem(item.id)} aria-label="export" className="grid size-6 place-items-center rounded-md text-faint hover:text-brand-600"><Download size={11} /></button>
                  <button onClick={() => void remove(item.id)} aria-label="delete" className="grid size-6 place-items-center rounded-md text-faint hover:bg-rose-50 hover:text-rose-500"><Trash2 size={11} /></button>
                </div>
              ))}
              {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line px-3 py-6 text-center">
                  <LockKeyhole size={18} className="mx-auto text-faint" />
                  <p className="mt-1.5 text-[10.5px] text-muted">{locale === "fa" ? "گنجینه خالی است. یک مورد امن اضافه کنید." : "Your vault is empty. Add a secure item."}</p>
                </div>
              ) : null}
            </div>
          </Card>

          {opened ? (
            <Card className="border-brand-200 p-3.5">
              <SectionTitle title={opened.name} subtitle={locale === "fa" ? "محتوای رمزگشایی‌شده (فقط در حافظه)" : "Decrypted content (memory only)"} icon={<Eye size={14} />} action={
                <button onClick={() => { void navigator.clipboard.writeText(opened.content); notify(locale === "fa" ? "کپی شد" : "Copied"); }} className="rounded-md border border-line px-2 py-1 text-[9px] text-ink-soft"><Copy size={10} className="me-1 inline" />{locale === "fa" ? "کپی" : "Copy"}</button>
              } />
              <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-canvas/70 p-2.5 text-[10.5px] leading-relaxed text-ink">{opened.content}</pre>
              <button onClick={() => setOpened(null)} className="mt-2 text-[9.5px] font-medium text-brand-600">{t("close")}</button>
            </Card>
          ) : null}

          <div className="rounded-xl border border-line bg-white p-3 text-[9.5px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium text-ink-soft"><ShieldCheck size={12} className="text-mint-500" /> {t("security")}</p>
            <p className="mt-1">
              {locale === "fa"
                ? "هر مورد با AES-256-GCM و کلید مشتق‌شده از رمز شما (scrypt) رمزگذاری می‌شود. رمز و متن اصلی روی سرور ذخیره نمی‌شوند و بدون رمز قابل بازیابی نیستند."
                : "Each item is sealed with AES-256-GCM using a scrypt-derived key. Neither the password nor plaintext is stored, and items cannot be recovered without your password."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- TIMELINE -------------------------------- */

type TimelineEntry = { id: string; kind: string; title: string; detail: string; at: string; module: string };

export function TimelineView() {
  const { t, locale, workspace } = useOrbit();
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/timeline?module=${filter}&q=${encodeURIComponent(query)}`, { cache: "no-store" });
        const data = (await response.json()) as { entries?: TimelineEntry[] };
        setEntries(data.entries ?? []);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(id);
  }, [filter, query]);

  const filters = ["all", "notes", "tasks", "files", "finance", "market", "pets", "goals", "devices", "vault", "radar", "ai"];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <History size={18} className="text-brand-600" /> ORBIT Timeline
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {locale === "fa" ? "تاریخ شفاف فعالیت‌های شما — فقط داده‌های خودتان" : "A transparent history of your own activity — nothing else"}
          </p>
        </div>
        <div className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2">
          <Search size={12} className="text-faint" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("search")} className="h-6 w-32 bg-transparent text-[10.5px] outline-none placeholder:text-faint" />
          {loading ? <Loader2 size={11} className="animate-spin text-faint" /> : null}
        </div>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {filters.map((item) => (
          <button key={item} onClick={() => setFilter(item)} className={cn("shrink-0 rounded-full border px-2.5 py-1 text-[10px]", filter === item ? "border-brand-200 bg-brand-50 font-medium text-brand-600" : "border-line bg-white text-muted")}>
            {item === "all" ? t("all") : item}
          </button>
        ))}
      </div>

      <Card className="p-3.5">
        <div className="space-y-0">
          {entries.map((entry, index) => (
            <div key={entry.id} className="flex gap-2.5">
              <div className="flex flex-col items-center">
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-[10px]", entry.module === "finance" ? "bg-amber-50 text-amber-500" : entry.module === "vault" ? "bg-navy-900/5 text-navy-800" : entry.module === "pets" ? "bg-rose-50 text-rose-500" : "bg-brand-50 text-brand-600")}>
                  {entry.module === "finance" ? <Wallet size={12} /> : entry.module === "vault" ? <Lock size={12} /> : entry.module === "pets" ? <PawPrint size={12} /> : entry.module === "devices" ? <MonitorSmartphone size={12} /> : entry.module === "files" ? <Files size={12} /> : <Activity size={12} />}
                </span>
                {index < entries.length - 1 ? <span className="my-0.5 w-px flex-1 bg-line" /> : null}
              </div>
              <div className="min-w-0 flex-1 pb-3">
                <p className="truncate text-[11px] text-ink">{entry.title}</p>
                <p className="mt-0.5 text-[9px] text-faint">
                  {entry.detail} · {formatJalali(entry.at, locale, { withWeekday: true, short: true })} · {formatTehranTime(entry.at, locale)}
                </p>
              </div>
              <span className="h-fit shrink-0 rounded-full bg-canvas px-1.5 py-0.5 text-[8px] text-muted">{entry.module}</span>
            </div>
          ))}
          {entries.length === 0 && !loading ? <p className="py-6 text-center text-[11px] text-muted">{locale === "fa" ? "فعالیتی برای نمایش نیست." : "No activity to show."}</p> : null}
        </div>
        <p className="mt-1 border-t border-line pt-2 text-[8.5px] text-faint">
          {locale === "fa" ? "همه موارد از پایگاه داده خود شما خوانده می‌شوند." : "Every entry is read from your own stored data."} · {workspace.activities.length} {locale === "fa" ? "رویداد ثبت‌شده" : "logged events"}
        </p>
      </Card>
    </div>
  );
}

/* --------------------------------- CONNECT --------------------------------- */

type AutoCapture = {
  source: string;
  capturedAt: string;
  entries: Array<{ id: string; kind: string; title: string; detail: string; at: string; module: string }>;
};

export function ConnectView() {
  const { workspace, t, locale, notify } = useOrbit();
  const [pairings, setPairings] = useState(workspace.pairings);
  const [transfers, setTransfers] = useState(workspace.transfers);
  const [code, setCode] = useState<string | null>(null);
  const [claim, setClaim] = useState("");
  const [draft, setDraft] = useState({ kind: "text", content: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auto, setAuto] = useState<AutoCapture | null>(null);

  const loadTimelineAuto = async () => {
    try {
      const response = await fetch("/api/timeline?module=devices", { cache: "no-store" });
      const data = (await response.json()) as AutoCapture;
      setAuto(data);
    } catch {
      setAuto(null);
    }
  };

  useEffect(() => {
    void loadTimelineAuto();
  }, []);

  const post = async (payload: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/connect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await response.json()) as { ok: boolean; code?: string; error?: string };
      if (!data.ok) setError(data.error ?? "error");
      const list = await fetch("/api/connect");
      const payloadList = (await list.json()) as { pairings?: typeof pairings; transfers?: typeof transfers };
      if (payloadList.pairings) setPairings(payloadList.pairings);
      if (payloadList.transfers) setTransfers(payloadList.transfers);
      return data;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
          <MonitorSmartphone size={18} className="text-brand-600" /> ORBIT Connect
        </h2>
        <p className="mt-0.5 text-[11.5px] text-muted">
          {locale === "fa" ? "اتصال امن دستگاه‌های خودتان، انتقال متن، لینک و فایل" : "Pair your own devices, transfer text, links and files"}
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="p-3.5">
          <SectionTitle title={locale === "fa" ? "جفت‌سازی امن" : "Secure pairing"} subtitle="6-digit code · same account" icon={<Fingerprint size={14} />} />
          <div className="mt-2.5 space-y-1.5">
            {workspace.devices.map((device) => (
              <button
                key={device.id}
                onClick={async () => {
                  const data = await post({ op: "pair", deviceName: device.name, platform: device.platform });
                  setCode(data.code ?? null);
                }}
                disabled={busy}
                className="flex w-full items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-2 text-start hover:border-brand-200"
              >
                <span className="grid size-7 place-items-center rounded-lg bg-canvas text-ink-soft">{device.platform === "windows" ? <Laptop size={13} /> : <Smartphone size={13} />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10.5px] font-medium text-ink">{device.name}</span>
                  <span className="block text-[8.5px] text-faint">{device.os}</span>
                </span>
                <Link2 size={12} className="text-brand-500" />
              </button>
            ))}
          </div>
          {code ? (
            <div className="mt-2 rounded-xl border border-brand-200 bg-brand-50/70 p-2.5 text-center">
              <p className="text-[9px] text-muted">{locale === "fa" ? "کد جفت‌سازی" : "Pairing code"}</p>
              <p className="text-[22px] font-semibold tracking-[0.3em] tabular text-brand-700">{code}</p>
              <p className="text-[8.5px] text-faint">{locale === "fa" ? "در ۱۰ دقیقه روی دستگاه دیگر وارد کنید." : "Enter on the other device within 10 minutes."}</p>
            </div>
          ) : null}
          <div className="mt-2 flex items-center gap-1.5">
            <input value={claim} onChange={(event) => setClaim(event.target.value)} placeholder={locale === "fa" ? "کد ۶ رقمی" : "6-digit code"} className={cn(inputClass, "h-8 py-1 text-[10.5px]")} inputMode="numeric" maxLength={6} />
            <Button
              size="sm"
              disabled={busy || claim.length !== 6}
              onClick={async () => {
                const data = await post({ op: "claim", code: claim });
                if (data.ok) { notify(locale === "fa" ? "دستگاه جفت شد" : "Device paired"); setClaim(""); }
              }}
            >
              <Check size={12} />
            </Button>
          </div>
          {error ? <p className="mt-1 text-[9px] text-rose-500">{error === "invalid_code" ? (locale === "fa" ? "کد نامعتبر است." : "Invalid code.") : locale === "fa" ? "کد فعالی یافت نشد." : "No matching pairing code."}</p> : null}
        </Card>

        <Card className="p-3.5 lg:col-span-2">
          <SectionTitle title={locale === "fa" ? "ارسال امن" : "Encrypted transfer"} subtitle={locale === "fa" ? "متن، لینک یا کلیپ‌بورد" : "Text, link or clipboard"} icon={<Send size={14} />} />
          <div className="mt-2.5 space-y-2">
            <div className="flex gap-1.5">
              {(["text", "link", "clipboard"] as const).map((kind) => (
                <button key={kind} onClick={() => setDraft({ ...draft, kind })} className={cn("flex-1 rounded-lg border px-2 py-1 text-[10px]", draft.kind === kind ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-muted")}>
                  {kind === "text" ? (locale === "fa" ? "متن" : "Text") : kind === "link" ? (locale === "fa" ? "لینک" : "Link") : locale === "fa" ? "کلیپ‌بورد" : "Clipboard"}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={draft.content}
              onChange={(event) => setDraft({ ...draft, content: event.target.value })}
              placeholder={locale === "fa" ? "محتوا را اینجا بنویسید یا جای‌گذاری کنید…" : "Type or paste content to send…"}
              className={cn(inputClass, "resize-none")}
            />
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="secondary" onClick={async () => {
                try {
                  const text = await navigator.clipboard.readText();
                  if (text) setDraft({ ...draft, content: text });
                } catch {
                  setError(locale === "fa" ? "دسترسی کلیپ‌بورد ممکن نیست." : "Clipboard access unavailable.");
                }
              }}>
                <Clipboard size={12} /> {locale === "fa" ? "خواندن کلیپ‌بورد" : "Read clipboard"}
              </Button>
              <Button size="sm" disabled={busy || !draft.content.trim()} onClick={async () => {
                const data = await post({ op: "send", kind: draft.kind, content: draft.content, fromDevice: "This device", toDevice: "Paired device" });
                if (data.ok) { setDraft({ ...draft, content: "" }); notify(locale === "fa" ? "ارسال شد" : "Sent securely"); }
              }}>
                {busy ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />} {locale === "fa" ? "ارسال" : "Send"}
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-3.5">
          <SectionTitle title={locale === "fa" ? "انتقال‌های اخیر" : "Recent transfers"} subtitle={`${localizeDigits(transfers.length, locale)} ${locale === "fa" ? "مورد" : "items"}`} icon={<Files size={14} />} />
          <div className="mt-2 space-y-1.5">
            {transfers.slice(0, 8).map((transfer) => (
              <div key={transfer.id} className="flex items-start gap-2 rounded-xl border border-line bg-white p-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">{transfer.kind === "link" ? <Globe2 size={12} /> : transfer.kind === "clipboard" ? <Clipboard size={12} /> : <Files size={12} />}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10.5px] text-ink">{transfer.content}</p>
                  <p className="text-[8.5px] text-faint">{transfer.fromDevice} → {transfer.toDevice} · {formatTehranTime(transfer.createdAt, locale)} · {localizeDigits(transfer.sizeBytes, locale)} B</p>
                </div>
                <button onClick={() => { void navigator.clipboard.writeText(transfer.content); notify(locale === "fa" ? "کپی شد" : "Copied"); }} aria-label="copy" className="grid size-6 place-items-center rounded-md text-faint hover:text-brand-600"><Copy size={11} /></button>
              </div>
            ))}
            {transfers.length === 0 ? <p className="py-4 text-center text-[10.5px] text-muted">{locale === "fa" ? "هنوز انتقالی انجام نشده." : "No transfers yet."}</p> : null}
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "جفت‌سازی‌های فعال" : "Active pairings"} icon={<Wifi size={14} />} />
            <div className="mt-2 space-y-1.5">
              {pairings.map((pairing) => (
                <div key={pairing.id} className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <span className={cn("size-1.5 rounded-full", pairing.claimed ? "bg-mint-500" : "bg-amber-500")} />
                    <span className="truncate text-ink-soft">{pairing.deviceName}</span>
                  </span>
                  <span className="shrink-0 font-medium tabular text-muted">{pairing.code}</span>
                </div>
              ))}
              {pairings.length === 0 ? <p className="text-[9.5px] text-muted">{locale === "fa" ? "کدی ساخته نشده است." : "No codes generated yet."}</p> : null}
            </div>
          </Card>
          <div className="rounded-xl border border-line bg-white p-3 text-[9px] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5 font-medium text-ink-soft"><ShieldCheck size={11} className="text-mint-500" /> {t("security")}</p>
            <p className="mt-1">
              {locale === "fa"
                ? "جفت‌سازی فقط بین دستگاه‌های همین حساب امکان‌پذیر است. انتقال‌ها تا زمان تحویل روی سرور نگهداری می‌شوند و می‌توانید آن‌ها را حذف کنید."
                : "Pairing is limited to devices of this account. Transfers are stored until delivery and can be cleared by you."}
            </p>
            {auto ? <p className="mt-1 text-[8.5px] text-faint">{auto.entries.length} {locale === "fa" ? "رویداد دستگاه در تاریخچه ثبت شده است." : "device events recorded in your timeline."}</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- SPACE ---------------------------------- */

const PLANETS = [
  { key: "dashboard", fa: "زمین", en: "Home", screen: "dashboard", role: "desktop" },
  { key: "life", fa: "عطارد", en: "Life", screen: "life", role: "desktop" },
  { key: "market", fa: "زهره", en: "Market", screen: "market", role: "both" },
  { key: "pets", fa: "مریخ", en: "Pets", screen: "pets", role: "both" },
  { key: "weather", fa: "مشتری", en: "Weather", screen: "weather", role: "both" },
  { key: "vault", fa: "زحل", en: "Vault", screen: "vault", role: "both" },
  { key: "connect", fa: "اورانوس", en: "Connect", screen: "connect", role: "both" },
  { key: "radar", fa: "نپتون", en: "Radar", screen: "radar", role: "both" },
];

export function SpaceView({ onNavigate }: { onNavigate: (target: string) => void }) {
  const { locale, t } = useOrbit();
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
          <Orbit size={18} className="text-violet-600" /> ORBIT Space
        </h2>
        <p className="mt-0.5 text-[11.5px] text-muted">
          {locale === "fa" ? "ناوبری سیاره‌ای بین ماژول‌ها — کاملاً اختیاری" : "Planetary navigation between modules — entirely optional"}
        </p>
      </div>

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-4 text-white">
        <div className="pointer-events-none absolute inset-0 ring-grid opacity-40" />
        <div className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center">
          <div className="relative size-[300px] sm:size-[380px]">
            <span className="absolute inset-0 rounded-full border border-white/10" />
            <span className="absolute inset-8 rounded-full border border-dashed border-white/10" />
            <span className="absolute inset-16 rounded-full border border-white/8" />
            <span className="absolute inset-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-br from-brand-400 via-brand-600 to-violet-600 text-[11px] font-semibold shadow-[0_0_40px_rgba(90,120,255,0.6)]">ORBIT</span>
            <span className="absolute inset-6 animate-spin-slow rounded-full border border-transparent border-t-violet-300/50" />
          </div>
        </div>
        <div className="relative grid grid-cols-2 gap-2 pt-2 sm:grid-cols-4">
          {PLANETS.map((planet, index) => (
            <button
              key={planet.key}
              onMouseEnter={() => setHovered(planet.key)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onNavigate(planet.key)}
              className={cn("group rounded-2xl border p-2.5 text-start backdrop-blur transition", hovered === planet.key ? "border-white/30 bg-white/15" : "border-white/10 bg-white/5")}
            >
              <div className="flex items-center justify-between">
                <span
                  className="size-9 rounded-full shadow-inner"
                  style={{
                    background: ["#4C9AFF", "#B8C2D9", "#F0A34A", "#E8657A", "#7B61FF", "#23B58C", "#6690FF", "#9A85FF"][index % 8],
                    boxShadow: "inset -6px -6px 12px rgba(0,0,0,0.35)",
                  }}
                />
                <ArrowRight size={12} className="text-white/40 transition group-hover:text-white" />
              </div>
              <p className="mt-1.5 text-[11px] font-semibold">{locale === "fa" ? planet.fa : planet.en}</p>
              <p className="text-[8.5px] text-white/45">{planet.key}</p>
            </button>
          ))}
        </div>
        <p className="relative mt-3 text-[8.5px] text-white/40">
          {locale === "fa" ? "این محیط صرفاً یک لایه ناوبری است و بار اصلی برنامه را افزایش نمی‌دهد." : "This environment is only a navigation layer and keeps the core app lightweight."}
        </p>
      </div>
    </div>
  );
}

export type { AndroidScreen, DeskView };
