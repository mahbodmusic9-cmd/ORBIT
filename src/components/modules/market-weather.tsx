"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  BellRing,
  Bitcoin,
  Check,
  Coins,
  Droplets,
  ExternalLink,
  Globe2,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Star,
  Sun,
  Trash2,
  TrendingUp,
  Wind,
} from "lucide-react";
import { useOrbit } from "@/components/orbit-provider";
import { Button, Card, Field, Pill, SectionTitle, Sparkline, cn, inputClass } from "@/components/ui";
import { cityByKey, formatIranMoney, formatTehranTime, IRAN_CITIES } from "@/lib/iran";
import { formatJalali } from "@/lib/jalali";
import type { MarketSnapshot, Quote, WeatherSnapshot } from "@/lib/live";

function lastUpdateLabel(iso: string, locale: "fa" | "en") {
  const date = new Date(iso);
  const time = formatTehranTime(date, locale, true);
  return locale === "fa" ? `تهران ${time}` : `Tehran ${time}`;
}

export function useMarket() {
  const [data, setData] = useState<MarketSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/market${force ? "?refresh=1" : ""}`, { cache: "no-store" });
      const payload = (await response.json()) as MarketSnapshot & { ok: boolean };
      if (!payload.ok) throw new Error("unavailable");
      setData(payload);
      setError(payload.errors?.length ? payload.errors.join(" · ") : null);
    } catch {
      setError("Market provider unreachable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const interval = setInterval(() => void load(), 120_000);
    return () => clearInterval(interval);
  }, [load]);

  return { data, loading, error, refresh: () => load(true) };
}

export function useWeather(cityKey: string) {
  const [data, setData] = useState<WeatherSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    async (force = false) => {
      setLoading(true);
      try {
        const response = await fetch(`/api/weather?city=${cityKey}${force ? "&refresh=1" : ""}`, { cache: "no-store" });
        const payload = (await response.json()) as { ok: boolean; weather?: WeatherSnapshot };
        if (payload.ok && payload.weather) setData(payload.weather);
      } catch {
        /* keeps previous sample */
      } finally {
        setLoading(false);
      }
    },
    [cityKey],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, refresh: () => load(true) };
}

function priceOf(quote: Quote, unit: "toman" | "rial") {
  if (quote.priceRial == null) return null;
  return unit === "toman" ? quote.priceRial / 10 : quote.priceRial;
}

function QuoteRow({
  quote,
  unit,
  locale,
  favorite,
  onFavorite,
}: {
  quote: Quote;
  unit: "toman" | "rial";
  locale: "fa" | "en";
  favorite: boolean;
  onFavorite: () => void;
}) {
  const value = priceOf(quote, unit);
  const change = quote.changePct24h;
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2.5">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg text-[10px] font-semibold", quote.group === "crypto" ? "bg-violet-50 text-violet-600" : quote.group === "metal" ? "bg-amber-50 text-amber-500" : "bg-brand-50 text-brand-600")}>
        {quote.symbol.slice(0, 4)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[11.5px] font-medium text-ink">{locale === "fa" ? quote.labelFa : quote.labelEn}</p>
        <p className="truncate text-[9px] text-faint">
          {quote.derived ? (locale === "fa" ? "نرخ محاسبه‌شده" : "cross-derived") : quote.source}
        </p>
      </div>
      <div className="shrink-0 text-end">
        {quote.unavailable || value == null ? (
          <p className="text-[10px] text-faint">{locale === "fa" ? "در دسترس نیست" : "Unavailable"}</p>
        ) : (
          <p className="text-[11.5px] font-semibold tabular text-ink">
            {formatIranMoney(value * 10, locale, unit, value > 1_000_000)}
          </p>
        )}
        <p className="text-[9px] tabular text-muted">
          {quote.priceUsd != null ? `$${quote.priceUsd < 1 ? quote.priceUsd.toFixed(4) : quote.priceUsd.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : "—"}
        </p>
      </div>
      {change != null ? (
        <span className={cn("inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-medium", change >= 0 ? "bg-mint-50 text-mint-500" : "bg-rose-50 text-rose-500")}>
          {change >= 0 ? <ArrowUpRight size={9} /> : <ArrowDownRight size={9} />}
          {Math.abs(change).toFixed(1)}%
        </span>
      ) : (
        <button onClick={onFavorite} aria-label="favorite" className="grid size-6 shrink-0 place-items-center rounded-md text-faint hover:text-amber-500">
          <Star size={12} className={favorite ? "fill-amber-400 text-amber-400" : ""} />
        </button>
      )}
    </div>
  );
}

export function MarketView() {
  const { workspace, t, locale, run, pending } = useOrbit();
  const { data, loading, error, refresh } = useMarket();
  const [tab, setTab] = useState<"iran" | "crypto" | "converter" | "alerts">("iran");
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState<"toman" | "rial">(workspace.prefs.currency);
  const [convert, setConvert] = useState({ amount: "100", from: "fx:usd", to: "crypto:bitcoin" });
  const [alertDraft, setAlertDraft] = useState({ assetKey: "fx:usd", direction: "above", target: "" });

  const favorites = workspace.prefs.favorites;

  const quotes = useMemo(() => {
    const list = data?.quotes ?? [];
    const filtered = list.filter((quote) =>
      query.trim() ? `${quote.labelEn} ${quote.labelFa} ${quote.symbol}`.toLowerCase().includes(query.toLowerCase()) : true,
    );
    if (tab === "crypto") return filtered.filter((quote) => quote.group === "crypto");
    return filtered.filter((quote) => quote.group !== "crypto");
  }, [data, query, tab]);

  const toggleFavorite = (key: string) => {
    const next = favorites.includes(key) ? favorites.filter((item) => item !== key) : [...favorites, key];
    void run("updatePrefs", { favorites: next });
  };

  const rialPerUnit = (key: string) => {
    const quote = data?.quotes.find((item) => item.key === key);
    return quote?.priceRial ?? null;
  };

  const converterResult = useMemo(() => {
    const amount = Number(convert.amount) || 0;
    const fromRial = convert.from === "toman" ? 10 : convert.from === "rial" ? 1 : rialPerUnit(convert.from);
    const toRial = convert.to === "toman" ? 10 : convert.to === "rial" ? 1 : rialPerUnit(convert.to);
    if (!fromRial || !toRial) return null;
    return (amount * fromRial) / toRial;
  }, [convert, data]);

  const allOptions = [
    { key: "toman", labelFa: "تومان", labelEn: "Toman" },
    { key: "rial", labelFa: "ریال", labelEn: "Rial" },
    ...(data?.quotes ?? []).map((quote) => ({ key: quote.key, labelFa: quote.labelFa, labelEn: quote.labelEn })),
  ];

  const triggered = workspace.alerts.filter((alert) => {
    const quote = data?.quotes.find((item) => item.key === alert.assetKey);
    const current = quote?.priceRial != null ? (unit === "toman" ? quote.priceRial / 10 : quote.priceRial) : null;
    if (current == null) return false;
    return alert.direction === "above" ? current >= alert.target : current <= alert.target;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <TrendingUp size={18} className="text-brand-600" /> {locale === "fa" ? "بازار اوربیت" : "ORBIT Market"}
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {locale === "fa" ? "نرخ‌های زنده بازار ایران، طلا و رمزارزها" : "Live Iranian market, gold and crypto rates"}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex rounded-lg border border-line bg-white p-0.5 text-[10px]">
            {(["toman", "rial"] as const).map((option) => (
              <button key={option} onClick={() => setUnit(option)} className={cn("rounded-md px-2 py-1", unit === option ? "bg-brand-50 font-medium text-brand-600" : "text-muted")}>
                {option === "toman" ? (locale === "fa" ? "تومان" : "Toman") : locale === "fa" ? "ریال" : "Rial"}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={loading}>
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> {locale === "fa" ? "به‌روزرسانی" : "Refresh"}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-white px-3 py-2 text-[10px] text-muted">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1 font-medium text-ink-soft">
            <Globe2 size={11} className="text-brand-500" /> {locale === "fa" ? "منبع داده:" : "Source:"} {data?.sources.join(" · ") || "—"}
          </span>
          {data ? <span>· {locale === "fa" ? "آخرین به‌روزرسانی" : "Last update"} {lastUpdateLabel(data.fetchedAt, locale)}</span> : null}
          {error ? <span className="inline-flex items-center gap-1 text-amber-500"><AlertTriangle size={10} /> {error}</span> : null}
        </div>
        <p className="mt-1 text-[9.5px] text-faint">
          {locale === "fa"
            ? "نرخ‌ها مستقیماً از منابع ذکرشده دریافت می‌شوند. موارد «در دسترس نیست» هرگز با عدد ساختگی پر نمی‌شوند."
            : "Prices come directly from the listed providers. Unavailable items are never filled with fabricated numbers."}
        </p>
      </div>

      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
        {([
          { key: "iran", label: locale === "fa" ? "بازار ایران" : "Iran market", icon: Coins },
          { key: "crypto", label: locale === "fa" ? "رمزارزها" : "Crypto", icon: Bitcoin },
          { key: "converter", label: locale === "fa" ? "تبدیل ارز" : "Converter", icon: ArrowLeftRight },
          { key: "alerts", label: locale === "fa" ? "هشدارها" : "Alerts", icon: BellRing },
        ] as const).map((item) => (
          <button key={item.key} onClick={() => setTab(item.key)} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px]", tab === item.key ? "border-brand-200 bg-brand-50 font-medium text-brand-600" : "border-line bg-white text-muted")}>
            <item.icon size={12} /> {item.label}
          </button>
        ))}
      </div>

      {tab === "iran" || tab === "crypto" ? (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Card className="p-3">
            <div className="mb-2 flex h-8 items-center gap-1.5 rounded-lg border border-line bg-canvas/60 px-2.5">
              <Search size={12} className="text-faint" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={locale === "fa" ? "جستجوی دارایی…" : "Search assets…"} className="h-6 flex-1 bg-transparent text-[11px] outline-none placeholder:text-faint" />
              {loading ? <Loader2 size={12} className="animate-spin text-faint" /> : null}
            </div>
            <div className="space-y-1.5">
              {quotes.map((quote) => (
                <QuoteRow key={quote.key} quote={quote} unit={unit} locale={locale} favorite={favorites.includes(quote.key)} onFavorite={() => toggleFavorite(quote.key)} />
              ))}
              {quotes.length === 0 && !loading ? (
                <p className="py-6 text-center text-[11px] text-muted">{locale === "fa" ? "داده‌ای برای نمایش نیست." : "No data available."}</p>
              ) : null}
            </div>
          </Card>

          <div className="space-y-3">
            <Card className="p-3.5">
              <SectionTitle title={locale === "fa" ? "دارایی‌های منتخب" : "Favorites"} icon={<Star size={13} />} />
              <div className="mt-2 space-y-1.5">
                {(data?.quotes ?? []).filter((quote) => favorites.includes(quote.key)).map((quote) => (
                  <div key={quote.key} className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="truncate text-ink-soft">{locale === "fa" ? quote.labelFa : quote.labelEn}</span>
                    <span className="shrink-0 tabular font-medium text-ink">
                      {quote.priceRial != null ? formatIranMoney(quote.priceRial, locale, unit, true) : "—"}
                    </span>
                  </div>
                ))}
                {favorites.length === 0 ? <p className="py-2 text-[10px] text-muted">{locale === "fa" ? "با ستاره، دارایی را به این بخش اضافه کنید." : "Star an asset to pin it here."}</p> : null}
              </div>
            </Card>
            <Card className="p-3.5">
              <SectionTitle title={locale === "fa" ? "نمودار بیت‌کوین" : "Bitcoin trend"} subtitle={locale === "fa" ? "۷ روز گذشته · CoinGecko" : "Last 7 days · CoinGecko"} icon={<Bitcoin size={13} />} />
              {(() => {
                const btc = data?.quotes.find((quote) => quote.key === "crypto:bitcoin");
                const spark = btc?.sparkline ?? [];
                if (spark.length < 2) return <p className="mt-3 text-[10px] text-muted">{locale === "fa" ? "نمودار در دسترس نیست." : "Chart unavailable."}</p>;
                return (
                  <div className="mt-2">
                    <Sparkline values={spark} tone="#7B61FF" />
                    <div className="mt-1 flex items-center justify-between text-[9.5px] text-muted">
                      <span>{locale === "fa" ? "بازار جهانی" : "Global market"}</span>
                      <span className="tabular">${btc?.priceUsd?.toLocaleString("en-US", { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                );
              })()}
            </Card>
          </div>
        </div>
      ) : null}

      {tab === "converter" ? (
        <Card className="max-w-xl p-4">
          <SectionTitle title={locale === "fa" ? "تبدیل ارز و دارایی" : "Currency & asset converter"} subtitle={locale === "fa" ? "بر پایه نرخ‌های زنده" : "Based on live rates"} icon={<ArrowLeftRight size={14} />} />
          <div className="mt-3 space-y-2">
            <Field label={locale === "fa" ? "مقدار" : "Amount"}>
              <input value={convert.amount} onChange={(event) => setConvert({ ...convert, amount: event.target.value })} className={inputClass} inputMode="decimal" />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={locale === "fa" ? "از" : "From"}>
                <select value={convert.from} onChange={(event) => setConvert({ ...convert, from: event.target.value })} className={inputClass}>
                  {allOptions.map((option) => <option key={option.key} value={option.key}>{locale === "fa" ? option.labelFa : option.labelEn}</option>)}
                </select>
              </Field>
              <Field label={locale === "fa" ? "به" : "To"}>
                <select value={convert.to} onChange={(event) => setConvert({ ...convert, to: event.target.value })} className={inputClass}>
                  {allOptions.map((option) => <option key={option.key} value={option.key}>{locale === "fa" ? option.labelFa : option.labelEn}</option>)}
                </select>
              </Field>
            </div>
            <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3">
              <p className="text-[10px] text-muted">{locale === "fa" ? "نتیجه" : "Result"}</p>
              <p className="mt-0.5 text-[18px] font-semibold tabular text-brand-700">
                {converterResult == null ? "—" : converterResult.toLocaleString(locale === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: converterResult < 1 ? 6 : 2 })}
              </p>
              <p className="mt-1 text-[9.5px] text-faint">
                {locale === "fa" ? "نرخ تبدیل از آخرین داده زنده محاسبه شده است." : "Calculated from the latest live sample."}
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {tab === "alerts" ? (
        <div className="grid gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
          <Card className="h-fit p-4">
            <SectionTitle title={locale === "fa" ? "هشدار قیمت" : "Price alert"} icon={<BellRing size={14} />} />
            <div className="mt-3 space-y-2">
              <Field label={locale === "fa" ? "دارایی" : "Asset"}>
                <select value={alertDraft.assetKey} onChange={(event) => setAlertDraft({ ...alertDraft, assetKey: event.target.value })} className={inputClass}>
                  {(data?.quotes ?? []).filter((quote) => quote.priceRial != null).map((quote) => (
                    <option key={quote.key} value={quote.key}>{locale === "fa" ? quote.labelFa : quote.labelEn}</option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label={locale === "fa" ? "شرط" : "Condition"}>
                  <select value={alertDraft.direction} onChange={(event) => setAlertDraft({ ...alertDraft, direction: event.target.value })} className={inputClass}>
                    <option value="above">{locale === "fa" ? "بالاتر از" : "Above"}</option>
                    <option value="below">{locale === "fa" ? "پایین‌تر از" : "Below"}</option>
                  </select>
                </Field>
                <Field label={`${locale === "fa" ? "هدف" : "Target"} (${unit === "toman" ? (locale === "fa" ? "تومان" : "Toman") : locale === "fa" ? "ریال" : "Rial"})`}>
                  <input value={alertDraft.target} onChange={(event) => setAlertDraft({ ...alertDraft, target: event.target.value })} className={inputClass} inputMode="numeric" />
                </Field>
              </div>
              <Button
                size="sm"
                className="w-full"
                disabled={pending || !alertDraft.target}
                onClick={async () => {
                  const quote = data?.quotes.find((item) => item.key === alertDraft.assetKey);
                  await run("addAlert", {
                    assetKey: alertDraft.assetKey,
                    assetLabel: quote ? quote.labelEn : alertDraft.assetKey,
                    direction: alertDraft.direction,
                    target: Number(alertDraft.target),
                  });
                  setAlertDraft({ ...alertDraft, target: "" });
                }}
              >
                <Check size={13} /> {locale === "fa" ? "ساخت هشدار" : "Create alert"}
              </Button>
            </div>
          </Card>
          <Card className="p-4">
            <SectionTitle
              title={locale === "fa" ? "هشدارهای من" : "My alerts"}
              subtitle={`${workspace.alerts.length} ${locale === "fa" ? "هشدار" : "alerts"} · ${triggered.length} ${locale === "fa" ? "فعال" : "triggered"}`}
              icon={<BellRing size={14} />}
            />
            <div className="mt-3 space-y-1.5">
              {workspace.alerts.map((alert) => {
                const isTriggered = triggered.some((item) => item.id === alert.id);
                return (
                  <div key={alert.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-white p-2.5">
                    <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", isTriggered ? "bg-amber-50 text-amber-500" : "bg-canvas text-muted")}>
                      <BellRing size={13} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-ink">{alert.assetLabel}</p>
                      <p className="text-[9.5px] text-muted">
                        {alert.direction === "above" ? "≥" : "≤"} {alert.target.toLocaleString(locale === "fa" ? "fa-IR" : "en-US")} {unit}
                      </p>
                    </div>
                    {isTriggered ? <Pill tone="amber">{locale === "fa" ? "رسیده" : "Reached"}</Pill> : <Pill tone="neutral">{locale === "fa" ? "در انتظار" : "Watching"}</Pill>}
                    <button onClick={() => void run("deleteAlert", { id: alert.id })} aria-label="delete" className="grid size-6 place-items-center rounded-md text-faint hover:bg-rose-50 hover:text-rose-500">
                      <Trash2 size={11} />
                    </button>
                  </div>
                );
              })}
              {workspace.alerts.length === 0 ? <p className="py-3 text-center text-[11px] text-muted">{locale === "fa" ? "هنوز هشداری نساخته‌اید." : "No alerts yet."}</p> : null}
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

export function WeatherView() {
  const { workspace, t, locale, run } = useOrbit();
  const cityKey = workspace.prefs.city;
  const { data, loading, refresh } = useWeather(cityKey);
  const city = cityByKey(cityKey);
  const [favoritesWeather, setFavoritesWeather] = useState<string[]>([]);

  useEffect(() => {
    setFavoritesWeather(workspace.prefs.favorites.filter((item) => item.startsWith("city:")).map((item) => item.slice(5)));
  }, [workspace.prefs.favorites]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <Sun size={18} className="text-amber-500" /> {locale === "fa" ? "مرکز آب‌وهوا" : "Weather Center"}
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {locale === "fa" ? "پیش‌بینی ساعتی و هفتگی شهرهای ایران" : "Hourly and weekly forecasts for Iranian cities"}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={loading}>
          <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> {locale === "fa" ? "به‌روزرسانی" : "Refresh"}
        </Button>
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {IRAN_CITIES.map((item) => (
          <button
            key={item.key}
            onClick={() => void run("updatePrefs", { city: item.key })}
            className={cn("shrink-0 rounded-full border px-2.5 py-1.5 text-[10.5px]", cityKey === item.key ? "border-brand-200 bg-brand-50 font-medium text-brand-600" : "border-line bg-white text-muted")}
          >
            <MapPin size={10} className="me-1 inline" /> {locale === "fa" ? item.fa : item.en}
          </button>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-850 to-navy-700 p-4 text-white">
          <div className="pointer-events-none absolute -end-10 -top-12 size-40 rounded-full bg-brand-500/30 blur-2xl" />
          <p className="text-[10px] uppercase tracking-[0.14em] text-white/50">{locale === "fa" ? city.fa : city.en} · {data?.timezone ?? "Asia/Tehran"}</p>
          <p className="mt-1 text-[38px] font-semibold leading-none tabular">
            {data && !data.unavailable ? `${locale === "fa" ? data.current.tempC.toLocaleString("fa-IR") : data.current.tempC}°` : "—"}
          </p>
          <p className="mt-1 text-[12px] text-white/70">{data ? (locale === "fa" ? data.current.conditionFa : data.current.conditionEn) : t("loading")}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-[10px]">
            <span className="inline-flex items-center gap-1 text-white/70"><Droplets size={11} /> {locale === "fa" ? "رطوبت" : "Humidity"} {data ? data.current.humidity : "—"}%</span>
            <span className="inline-flex items-center gap-1 text-white/70"><Wind size={11} /> {locale === "fa" ? "باد" : "Wind"} {data ? data.current.windKmh : "—"} km/h</span>
          </div>
          <p className="mt-3 text-[9px] text-white/40">
            {locale === "fa" ? "منبع: " : "Source: "}{data?.source ?? "Open-Meteo"} · {data ? lastUpdateLabel(data.fetchedAt, locale) : "—"}
          </p>
          {data?.unavailable ? (
            <p className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[9.5px] text-amber-300">
              <AlertTriangle size={10} /> {locale === "fa" ? "سرویس آب‌وهوا در دسترس نیست." : "Weather provider unreachable."}
            </p>
          ) : null}
        </div>

        <div className="space-y-3">
          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "پیش‌بینی ساعتی" : "Hourly forecast"} subtitle={data ? formatJalali(data.fetchedAt, locale, { short: true }) : ""} />
            <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
              {(data?.hourly ?? []).slice(0, 24).map((hour) => (
                <div key={hour.time} className="w-[52px] shrink-0 rounded-xl border border-line bg-white p-2 text-center">
                  <p className="text-[9px] text-faint">{hour.time.slice(11, 16)}</p>
                  <p className="mt-1 text-[13px] font-semibold tabular text-ink">{hour.tempC}°</p>
                  <p className="mt-0.5 text-[8px] text-brand-500">{hour.precip}%</p>
                </div>
              ))}
              {!data?.hourly.length ? <p className="py-3 text-[10px] text-muted">{t("loading")}</p> : null}
            </div>
          </Card>

          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "پیش‌بینی هفتگی" : "7-day forecast"} />
            <div className="mt-2 space-y-1">
              {(data?.daily ?? []).map((day) => (
                <div key={day.date} className="flex items-center gap-2 rounded-lg px-1 py-1.5 text-[10.5px] hover:bg-canvas/60">
                  <span className="w-20 shrink-0 text-muted">{formatJalali(`${day.date}T12:00:00`, locale, { withWeekday: true, short: true })}</span>
                  <span className="flex-1 text-[9.5px] text-faint">{day.precip}% {locale === "fa" ? "بارش" : "rain"}</span>
                  <span className="tabular text-ink-soft">{day.min}°</span>
                  <div className="h-1 w-16 overflow-hidden rounded-full bg-line-soft">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-violet-500" style={{ width: `${Math.min(100, Math.max(8, ((day.max - day.min) / 20) * 100))}%` }} />
                  </div>
                  <span className="tabular font-medium text-ink">{day.max}°</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-3.5">
        <SectionTitle title={locale === "fa" ? "شهرهای محبوب" : "Favorite locations"} subtitle={locale === "fa" ? "برای تغییر شهر انتخاب کنید" : "Select to switch the weather city"} icon={<Star size={13} />} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {IRAN_CITIES.slice(0, 8).map((item) => (
            <button
              key={item.key}
              onClick={() => void run("updatePrefs", { city: item.key })}
              className={cn("inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[10.5px]", cityKey === item.key ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-ink-soft")}
            >
              {locale === "fa" ? item.fa : item.en}
              {favoritesWeather.includes(item.key) ? <Star size={9} className="fill-amber-400 text-amber-400" /> : null}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[9px] text-faint">
          {locale === "fa" ? "داده‌ها از Open-Meteo با منطقه زمانی Asia/Tehran دریافت می‌شوند." : "Data from Open-Meteo using the Asia/Tehran timezone."}
        </p>
      </Card>
    </div>
  );
}

/** Compact strip used by both dashboards: Tehran clock + live USD/gold/BTC + weather. */
export function LiveStrip({ onOpen }: { onOpen?: (target: "market" | "weather") => void }) {
  const { workspace, locale } = useOrbit();
  const { data } = useMarket();
  const { data: weather } = useWeather(workspace.prefs.city);
  const [now, setNow] = useState<Date | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setNow(new Date());
    setVisible(true);
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  const unit = workspace.prefs.currency;
  const usd = data?.quotes.find((quote) => quote.key === "fx:usd");
  const gold = data?.quotes.find((quote) => quote.key === "metal:gold18");
  const btc = data?.quotes.find((quote) => quote.key === "crypto:bitcoin");

  const pill = (label: string, value: string, tone: "blue" | "amber" | "violet") => (
    <div className={cn("flex min-w-0 flex-1 flex-col rounded-xl border px-2.5 py-1.5", tone === "blue" ? "border-brand-100 bg-brand-50/60" : tone === "amber" ? "border-amber-500/20 bg-amber-50/70" : "border-violet-100 bg-violet-50/70")}>
      <span className="truncate text-[8.5px] text-muted">{label}</span>
      <span className="truncate text-[11px] font-semibold tabular text-ink">{visible ? value : "—"}</span>
    </div>
  );

  return (
    <section className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
      <div className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-2.5 py-2">
        <span className="grid size-8 place-items-center rounded-lg bg-navy-900 text-white"><Globe2 size={14} /></span>
        <div className="min-w-0">
          <p className="truncate text-[9px] text-muted">{locale === "fa" ? "ساعت تهران" : "Tehran time"}</p>
          <p className="text-[13px] font-semibold tabular leading-tight text-ink">{now ? formatTehranTime(now, locale) : "--:--"}</p>
          <p className="truncate text-[8.5px] text-faint">{now ? formatJalali(now, locale, { short: true }) : ""}</p>
        </div>
      </div>
      <button onClick={() => onOpen?.("market")} className="text-start">{pill(locale === "fa" ? "دلار آزاد" : "USD free market", usd?.priceRial != null ? formatIranMoney(usd.priceRial, locale, unit, true) : (locale === "fa" ? "در دسترس نیست" : "unavailable"), "blue")}</button>
      <button onClick={() => onOpen?.("market")} className="text-start">{pill(locale === "fa" ? "طلای ۱۸ عیار" : "18k gold", gold?.priceRial != null ? formatIranMoney(gold.priceRial, locale, unit, true) : (locale === "fa" ? "در دسترس نیست" : "unavailable"), "amber")}</button>
      <button onClick={() => onOpen?.("market")} className="text-start">{pill("Bitcoin", btc?.priceUsd != null ? `$${btc.priceUsd.toLocaleString("en-US", { maximumFractionDigits: 0 })}` : (locale === "fa" ? "در دسترس نیست" : "unavailable"), "violet")}</button>
      <button onClick={() => onOpen?.("weather")} className="flex items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-2 text-start">
        <span className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-500"><Sun size={14} /></span>
        <div className="min-w-0">
          <p className="truncate text-[9px] text-muted">{locale === "fa" ? cityByKey(workspace.prefs.city).fa : cityByKey(workspace.prefs.city).en}</p>
          <p className="text-[13px] font-semibold tabular leading-tight text-ink">{weather && !weather.unavailable ? `${weather.current.tempC}°` : "—"}</p>
          <p className="truncate text-[8.5px] text-faint">{weather ? (locale === "fa" ? weather.current.conditionFa : weather.current.conditionEn) : ""}</p>
        </div>
        <ExternalLink size={11} className="ms-auto text-faint" />
      </button>
    </section>
  );
}
