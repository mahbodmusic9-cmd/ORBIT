import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { marketSnapshots } from "@/db/schema";
import { IRAN_CITIES, cityByKey } from "./iran";

export type QuoteGroup = "currency" | "metal" | "crypto";

export type Quote = {
  key: string;
  labelFa: string;
  labelEn: string;
  symbol: string;
  group: QuoteGroup;
  priceRial: number | null;
  priceUsd: number | null;
  changePct24h: number | null;
  source: string;
  derived?: boolean;
  unavailable?: boolean;
  sparkline?: number[];
};

export type MarketSnapshot = {
  fetchedAt: string;
  sources: string[];
  usdFreeMarketRial: number | null;
  quotes: Quote[];
  errors: string[];
  cacheTtlSeconds: number;
};

type CacheEntry = { at: number; data: MarketSnapshot };
const globalCache = globalThis as typeof globalThis & {
  __orbitMarketCache?: CacheEntry;
  __orbitWeatherCache?: Map<string, { at: number; data: WeatherSnapshot }>;
  __orbitLastSnapshotWrite?: number;
};

const MARKET_TTL_MS = 90_000;
const TGJU_BASE = "https://api.tgju.org/v1/market/indicator/summary-table-data";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ORBIT/3.0";

async function getJson(url: string, timeout = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json", "User-Agent": UA },
    });
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function toNumber(input: unknown): number | null {
  if (typeof input === "number" && Number.isFinite(input)) return input;
  if (typeof input !== "string") return null;
  const cleaned = input
    .replace(/<[^>]*>/g, "")
    .replace(/,/g, "")
    .replace(/[^\d.-]/g, "")
    .trim();
  const value = Number(cleaned);
  return Number.isFinite(value) && cleaned !== "" ? value : null;
}

/** TGJU returns rows where column 0 is the latest value in Rial (Iranian assets). */
async function tgjuValue(indicator: string): Promise<number | null> {
  try {
    const payload = (await getJson(`${TGJU_BASE}/${indicator}`)) as {
      data?: Array<Array<string | number>>;
    };
    const cell = payload?.data?.[0]?.[0];
    return toNumber(cell);
  } catch {
    return null;
  }
}

const CRYPTO_IDS: Record<string, { fa: string; en: string; symbol: string }> = {
  bitcoin: { fa: "بیت‌کوین", en: "Bitcoin", symbol: "BTC" },
  ethereum: { fa: "اتریوم", en: "Ethereum", symbol: "ETH" },
  tether: { fa: "تتر", en: "Tether", symbol: "USDT" },
  binancecoin: { fa: "بایننس کوین", en: "BNB", symbol: "BNB" },
  solana: { fa: "سولانا", en: "Solana", symbol: "SOL" },
  ripple: { fa: "ریپل", en: "XRP", symbol: "XRP" },
  dogecoin: { fa: "دوج‌کوین", en: "Dogecoin", symbol: "DOGE" },
  toncoin: { fa: "تون‌کوین", en: "Toncoin", symbol: "TON" },
};

type CoinGeckoRow = {
  id: string;
  current_price: number;
  price_change_percentage_24h: number | null;
  sparkline_in_7d?: { price: number[] };
};

async function fetchCrypto(usdRial: number | null): Promise<{ quotes: Quote[]; error?: string }> {
  try {
    const ids = Object.keys(CRYPTO_IDS).join(",");
    const payload = (await getJson(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&sparkline=true&price_change_percentage=24h`,
      9000,
    )) as CoinGeckoRow[];
    if (!Array.isArray(payload)) throw new Error("unexpected payload");
    const quotes = payload.map<Quote>((row) => {
      const meta = CRYPTO_IDS[row.id] ?? { fa: row.id, en: row.id, symbol: row.id.toUpperCase() };
      const spark = row.sparkline_in_7d?.price ?? [];
      return {
        key: `crypto:${row.id}`,
        labelFa: meta.fa,
        labelEn: meta.en,
        symbol: meta.symbol,
        group: "crypto",
        priceUsd: row.current_price ?? null,
        priceRial: usdRial != null && row.current_price != null ? Math.round(row.current_price * usdRial) : null,
        changePct24h: row.price_change_percentage_24h ?? null,
        source: "CoinGecko",
        sparkline: spark.filter((_, index) => index % 6 === 0).slice(-28),
      };
    });
    return { quotes };
  } catch {
    return { quotes: [], error: "CoinGecko unreachable" };
  }
}

async function persistSnapshot(quotes: Quote[]) {
  const last = globalCache.__orbitLastSnapshotWrite ?? 0;
  if (Date.now() - last < 5 * 60_000) return;
  globalCache.__orbitLastSnapshotWrite = Date.now();
  try {
    const rows = quotes
      .filter((quote) => quote.priceRial != null || quote.priceUsd != null)
      .map((quote) => ({
        assetKey: quote.key,
        label: quote.labelEn,
        group: quote.group,
        priceRial: String(quote.priceRial ?? 0),
        priceUsd: String(quote.priceUsd ?? 0),
      }));
    if (rows.length) await db.insert(marketSnapshots).values(rows);
  } catch {
    /* history is best-effort */
  }
}

export async function getMarketSnapshot(force = false): Promise<MarketSnapshot> {
  const cached = globalCache.__orbitMarketCache;
  if (!force && cached && Date.now() - cached.at < MARKET_TTL_MS) return cached.data;

  const errors: string[] = [];
  const sources: string[] = [];

  const [usdRial, gold18Rial, silverUsd, coinRial, fxRaw] = await Promise.all([
    tgjuValue("price_dollar_rl"),
    tgjuValue("geram18"),
    tgjuValue("silver"),
    tgjuValue("sekke-emami"),
    getJson("https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,TRY", 8000).catch(
      () => null,
    ) as Promise<{ rates?: Record<string, number> } | null>,
  ]);

  if (usdRial != null) sources.push("TGJU (USD free market)");
  else errors.push("TGJU USD unavailable");
  if (gold18Rial != null) sources.push("TGJU (18k gold)");
  if (silverUsd != null) sources.push("TGJU (silver)");

  const fxRates = fxRaw?.rates ?? {};
  if (Object.keys(fxRates).length) sources.push("Frankfurter (ECB FX)");
  else errors.push("FX provider unavailable");

  const currency = (config: {
    key: string;
    fa: string;
    en: string;
    symbol: string;
    rial?: number | null;
    derived?: boolean;
    unavailable?: boolean;
    source: string;
  }): Quote => ({
    key: config.key,
    labelFa: config.fa,
    labelEn: config.en,
    symbol: config.symbol,
    group: "currency",
    priceRial: config.rial ?? null,
    priceUsd: config.symbol === "USD" ? 1 : config.rial != null && usdRial ? config.rial / usdRial : null,
    changePct24h: null,
    source: config.source,
    derived: config.derived,
    unavailable: config.unavailable,
  });

  const fxValue = (code: string) => {
    const rate = fxRates[code];
    if (!rate || !usdRial) return null;
    return Math.round(usdRial / rate);
  };

  const quotes: Quote[] = [
    currency({
      key: "fx:usd",
      fa: "دلار آمریکا",
      en: "US Dollar",
      symbol: "USD",
      rial: usdRial,
      source: "TGJU free-market rate",
    }),
    currency({
      key: "fx:eur",
      fa: "یورو",
      en: "Euro",
      symbol: "EUR",
      rial: fxValue("EUR"),
      derived: true,
      source: "ECB cross-rate × free-market USD",
    }),
    currency({
      key: "fx:gbp",
      fa: "پوند انگلیس",
      en: "British Pound",
      symbol: "GBP",
      rial: fxValue("GBP"),
      derived: true,
      source: "ECB cross-rate × free-market USD",
    }),
    currency({
      key: "fx:try",
      fa: "لیر ترکیه",
      en: "Turkish Lira",
      symbol: "TRY",
      rial: fxValue("TRY"),
      derived: true,
      source: "ECB cross-rate × free-market USD",
    }),
    currency({
      key: "fx:aed",
      fa: "درهم امارات",
      en: "UAE Dirham",
      symbol: "AED",
      rial: null,
      unavailable: true,
      source: "No live source configured",
    }),
    {
      key: "metal:gold18",
      labelFa: "طلای ۱۸ عیار (گرم)",
      labelEn: "18k Gold (gram)",
      symbol: "XAU18",
      group: "metal",
      priceRial: gold18Rial,
      priceUsd: gold18Rial && usdRial ? gold18Rial / usdRial : null,
      changePct24h: null,
      source: "TGJU",
      unavailable: gold18Rial == null,
    },
    {
      key: "metal:coin",
      labelFa: "سکه امامی",
      labelEn: "Emami Gold Coin",
      symbol: "COIN",
      group: "metal",
      priceRial: coinRial,
      priceUsd: coinRial && usdRial ? coinRial / usdRial : null,
      changePct24h: null,
      source: "TGJU",
      unavailable: coinRial == null,
    },
    {
      key: "metal:silver",
      labelFa: "نقره (اونس جهانی)",
      labelEn: "Silver (global oz)",
      symbol: "XAG",
      group: "metal",
      priceUsd: silverUsd,
      priceRial: silverUsd != null && usdRial ? Math.round(silverUsd * usdRial) : null,
      changePct24h: null,
      source: "TGJU (USD/oz)",
      unavailable: silverUsd == null,
    },
  ];

  const crypto = await fetchCrypto(usdRial);
  if (crypto.error) errors.push(crypto.error);
  else sources.push("CoinGecko (crypto)");

  const data: MarketSnapshot = {
    fetchedAt: new Date().toISOString(),
    sources,
    usdFreeMarketRial: usdRial,
    quotes: [...quotes, ...crypto.quotes],
    errors,
    cacheTtlSeconds: MARKET_TTL_MS / 1000,
  };

  globalCache.__orbitMarketCache = { at: Date.now(), data };
  await persistSnapshot(data.quotes);
  return data;
}

export async function getAssetHistory(assetKey: string, limit = 30) {
  try {
    const rows = await db
      .select()
      .from(marketSnapshots)
      .where(eq(marketSnapshots.assetKey, assetKey))
      .orderBy(desc(marketSnapshots.capturedAt))
      .limit(limit);
    return rows
      .map((row) => ({
        at: row.capturedAt.toISOString(),
        rial: Number(row.priceRial),
        usd: Number(row.priceUsd),
      }))
      .reverse();
  } catch {
    return [];
  }
}

/* ------------------------------- WEATHER ------------------------------- */

export type WeatherSnapshot = {
  city: { key: string; fa: string; en: string };
  fetchedAt: string;
  source: string;
  timezone: string;
  current: {
    tempC: number;
    humidity: number;
    windKmh: number;
    code: number;
    conditionFa: string;
    conditionEn: string;
    isDay: boolean;
  };
  hourly: Array<{ time: string; tempC: number; code: number; precip: number }>;
  daily: Array<{ date: string; max: number; min: number; code: number; precip: number }>;
  unavailable?: boolean;
  error?: string;
};

const WMO: Record<number, { fa: string; en: string }> = {
  0: { fa: "آسمان صاف", en: "Clear sky" },
  1: { fa: "عمدتاً صاف", en: "Mainly clear" },
  2: { fa: "نیمه‌ابری", en: "Partly cloudy" },
  3: { fa: "ابری", en: "Overcast" },
  45: { fa: "مه", en: "Fog" },
  48: { fa: "مه یخ‌زده", en: "Rime fog" },
  51: { fa: "نم‌نم باران", en: "Light drizzle" },
  53: { fa: "نم‌نم باران", en: "Drizzle" },
  55: { fa: "باران ریز", en: "Dense drizzle" },
  61: { fa: "باران ملایم", en: "Light rain" },
  63: { fa: "باران", en: "Rain" },
  65: { fa: "باران شدید", en: "Heavy rain" },
  71: { fa: "برف ملایم", en: "Light snow" },
  73: { fa: "برف", en: "Snow" },
  75: { fa: "برف شدید", en: "Heavy snow" },
  80: { fa: "رگبار", en: "Rain showers" },
  81: { fa: "رگبار", en: "Showers" },
  82: { fa: "رگبار شدید", en: "Violent showers" },
  95: { fa: "رعد و برق", en: "Thunderstorm" },
  96: { fa: "رعد و برق با تگرگ", en: "Thunderstorm with hail" },
  99: { fa: "رعد و برق شدید", en: "Severe thunderstorm" },
};

export async function getWeather(cityKey: string, force = false): Promise<WeatherSnapshot> {
  const city = cityByKey(cityKey);
  const cache = (globalCache.__orbitWeatherCache ??= new Map());
  const hit = cache.get(city.key);
  if (!force && hit && Date.now() - hit.at < 10 * 60_000) return hit.data;

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day` +
      `&hourly=temperature_2m,weather_code,precipitation_probability` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=Asia%2FTehran&forecast_days=7`;
    const payload = (await getJson(url, 9000)) as {
      current: {
        time: string;
        temperature_2m: number;
        relative_humidity_2m: number;
        wind_speed_10m: number;
        weather_code: number;
        is_day: number;
      };
      hourly: {
        time: string[];
        temperature_2m: number[];
        weather_code: number[];
        precipitation_probability: number[];
      };
      daily: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_probability_max: number[];
      };
    };
    const code = payload.current.weather_code;
    const data: WeatherSnapshot = {
      city: { key: city.key, fa: city.fa, en: city.en },
      fetchedAt: new Date().toISOString(),
      source: "Open-Meteo",
      timezone: "Asia/Tehran",
      current: {
        tempC: Math.round(payload.current.temperature_2m),
        humidity: Math.round(payload.current.relative_humidity_2m),
        windKmh: Math.round(payload.current.wind_speed_10m),
        code,
        conditionFa: WMO[code]?.fa ?? "نامشخص",
        conditionEn: WMO[code]?.en ?? "Unknown",
        isDay: payload.current.is_day === 1,
      },
      hourly: payload.hourly.time.slice(0, 24).map((time, index) => ({
        time,
        tempC: Math.round(payload.hourly.temperature_2m[index]),
        code: payload.hourly.weather_code[index],
        precip: payload.hourly.precipitation_probability[index] ?? 0,
      })),
      daily: payload.daily.time.map((date, index) => ({
        date,
        max: Math.round(payload.daily.temperature_2m_max[index]),
        min: Math.round(payload.daily.temperature_2m_min[index]),
        code: payload.daily.weather_code[index],
        precip: payload.daily.precipitation_probability_max[index] ?? 0,
      })),
    };
    cache.set(city.key, { at: Date.now(), data });
    return data;
  } catch {
    return {
      city: { key: city.key, fa: city.fa, en: city.en },
      fetchedAt: new Date().toISOString(),
      source: "Open-Meteo",
      timezone: "Asia/Tehran",
      current: {
        tempC: 0,
        humidity: 0,
        windKmh: 0,
        code: -1,
        conditionFa: "در دسترس نیست",
        conditionEn: "Unavailable",
        isDay: true,
      },
      hourly: [],
      daily: [],
      unavailable: true,
      error: "Weather provider unreachable",
    };
  }
}

export function weatherLabel(code: number, locale: "fa" | "en") {
  return locale === "fa" ? WMO[code]?.fa ?? "نامشخص" : WMO[code]?.en ?? "Unknown";
}

export const IRAN_CITY_KEYS = IRAN_CITIES.map((city) => city.key);
