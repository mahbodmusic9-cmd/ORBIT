import { toJalaali } from "./jalali";
import type { Locale } from "./types";

export const TEHRAN_TZ = "Asia/Tehran";

export const IRAN_CITIES = [
  { key: "tehran", fa: "تهران", en: "Tehran", lat: 35.6892, lon: 51.389 },
  { key: "mashhad", fa: "مشهد", en: "Mashhad", lat: 36.2605, lon: 59.6168 },
  { key: "isfahan", fa: "اصفهان", en: "Isfahan", lat: 32.6546, lon: 51.668 },
  { key: "shiraz", fa: "شیراز", en: "Shiraz", lat: 29.5918, lon: 52.5837 },
  { key: "tabriz", fa: "تبریز", en: "Tabriz", lat: 38.0962, lon: 46.2738 },
  { key: "karaj", fa: "کرج", en: "Karaj", lat: 35.8355, lon: 50.9915 },
  { key: "qom", fa: "قم", en: "Qom", lat: 34.6416, lon: 50.8746 },
  { key: "ahvaz", fa: "اهواز", en: "Ahvaz", lat: 31.3183, lon: 48.6706 },
  { key: "kish", fa: "کیش", en: "Kish", lat: 26.5575, lon: 53.9803 },
  { key: "rasht", fa: "رشت", en: "Rasht", lat: 37.2808, lon: 49.5832 },
  { key: "yazd", fa: "یزد", en: "Yazd", lat: 31.8974, lon: 54.3569 },
  { key: "bandar-abbas", fa: "بندرعباس", en: "Bandar Abbas", lat: 27.1865, lon: 56.2808 },
] as const;

export type CityKey = (typeof IRAN_CITIES)[number]["key"];

export function cityByKey(key: string) {
  return IRAN_CITIES.find((city) => city.key === key) ?? IRAN_CITIES[0];
}

/** Official Iranian public holidays with fixed Solar Hijri dates. */
export const IRAN_HOLIDAYS: Array<{ jm: number; jd: number; fa: string; en: string }> = [
  { jm: 1, jd: 1, fa: "نوروز", en: "Nowruz" },
  { jm: 1, jd: 2, fa: "نوروز", en: "Nowruz holiday" },
  { jm: 1, jd: 3, fa: "نوروز", en: "Nowruz holiday" },
  { jm: 1, jd: 4, fa: "نوروز", en: "Nowruz holiday" },
  { jm: 1, jd: 12, fa: "روز جمهوری اسلامی", en: "Islamic Republic Day" },
  { jm: 1, jd: 13, fa: "سیزده‌بدر", en: "Nature Day" },
  { jm: 3, jd: 14, fa: "رحلت امام خمینی", en: "Passing of Imam Khomeini" },
  { jm: 3, jd: 15, fa: "قیام ۱۵ خرداد", en: "Khordad 15 Uprising" },
  { jm: 11, jd: 22, fa: "پیروزی انقلاب اسلامی", en: "Islamic Revolution Day" },
  { jm: 12, jd: 29, fa: "ملی شدن صنعت نفت", en: "Oil Nationalization Day" },
];

/** Cultural occasions (not necessarily public holidays). */
export const IRAN_OCCASIONS: Array<{ jm: number; jd: number; fa: string; en: string }> = [
  { jm: 9, jd: 30, fa: "شب یلدا", en: "Yalda Night" },
  { jm: 10, jd: 5, fa: "روز خانواده", en: "Family Day" },
  { jm: 2, jd: 2, fa: "روز معلم", en: "Teacher's Day" },
  { jm: 7, jd: 13, fa: "روز تهران", en: "Tehran Day" },
  { jm: 12, jd: 5, fa: "روز مهندس", en: "Engineers' Day" },
];

export function todayInJalali(date = new Date()) {
  return toJalaali(date);
}

export function holidaysForJalali(jm: number, jd: number, locale: Locale) {
  const items = [...IRAN_HOLIDAYS, ...IRAN_OCCASIONS].filter(
    (item) => item.jm === jm && item.jd === jd,
  );
  return items.map((item) => ({
    label: locale === "fa" ? item.fa : item.en,
    official: IRAN_HOLIDAYS.some((h) => h.jm === item.jm && h.jd === item.jd),
  }));
}

export function upcomingOccasions(locale: Locale, limit = 4) {
  const { jy, jm, jd } = todayInJalali();
  const nowIndex = jm * 100 + jd;
  const all = [...IRAN_HOLIDAYS, ...IRAN_OCCASIONS]
    .map((item) => ({ ...item, index: item.jm * 100 + item.jd }))
    .sort((a, b) => a.index - b.index);
  const later = all.filter((item) => item.index >= nowIndex);
  const wrapped = all.filter((item) => item.index < nowIndex).map((item) => ({ ...item, jy: jy + 1 }));
  return [...later.map((item) => ({ ...item, jy })), ...wrapped].slice(0, limit).map((item) => ({
    label: locale === "fa" ? item.fa : item.en,
    month: item.jm,
    day: item.jd,
    year: item.jy,
    official: IRAN_HOLIDAYS.some((h) => h.jm === item.jm && h.jd === item.jd),
  }));
}

export function tehranNow(date = new Date()) {
  return new Date(
    date.toLocaleString("en-US", { timeZone: TEHRAN_TZ }),
  );
}

export function formatTehranTime(date: Date | string, locale: Locale, withSeconds = false) {
  const value = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    timeZone: TEHRAN_TZ,
    hour: "2-digit",
    minute: "2-digit",
    ...(withSeconds ? { second: "2-digit" } : {}),
    hour12: false,
  }).format(value);
}

/** Format a Rial amount in the user's preferred unit (Toman is the display default). */
export function formatIranMoney(rial: number, locale: Locale, unit: "toman" | "rial" = "toman", compact = false) {
  const value = unit === "toman" ? rial / 10 : rial;
  const formatted = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    maximumFractionDigits: 0,
    notation: compact ? "compact" : "standard",
  }).format(Math.round(value));
  return `${formatted} ${locale === "fa" ? (unit === "toman" ? "تومان" : "ریال") : unit === "toman" ? "Toman" : "Rial"}`;
}

export function faNum(input: number | string, locale: Locale) {
  const raw = typeof input === "number" ? String(input) : input;
  return locale === "fa"
    ? raw.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])
    : raw;
}
