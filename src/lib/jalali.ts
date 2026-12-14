/**
 * Jalali (Solar Hijri) <-> Gregorian conversion.
 * Ported from the well-known jalaali algorithm (Borkowski). No dependencies.
 */

const div = (a: number, b: number) => Math.trunc(a / b);
const mod = (a: number, b: number) => a - Math.trunc(a / b) * b;

function jalCal(jy: number) {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324,
    2394, 2456, 3178,
  ];
  let leapJ = -14;
  let jp = breaks[0];
  let jump = 0;
  for (let i = 1; i < breaks.length; i += 1) {
    const jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(jy + 621, 4) - div(jy + 621, 100) + div(jy + 621, 400) - 136;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy: jy + 621, march };
}

function g2d(gy: number, gm: number, gd: number) {
  let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn: number) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

export function toJalaali(date: Date): { jy: number; jm: number; jd: number } {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();
  let jy = gy - 621;
  const r = jalCal(jy);
  let jdn1f = g2d(gy, 3, r.march);
  let k = g2d(gy, gm, gd) - jdn1f;
  let jm: number;
  let jd: number;
  if (k >= 0) {
    if (k <= 185) {
      jm = 1 + div(k, 31);
      jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  jm = 7 + div(k, 30);
  jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

export function toGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  const r = jalCal(jy);
  return d2g(g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1);
}

export function jalaaliMonthLength(jy: number, jm: number) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return jalCal(jy).leap === 0 ? 30 : 29;
}

export const JALALI_MONTHS_FA = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];
export const JALALI_MONTHS_EN = [
  "Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar",
  "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand",
];
export const JALALI_WEEKDAYS_FA = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
export const JALALI_WEEKDAYS_EN = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export type CalendarSystem = "jalali" | "gregorian";

/** Saturday-based week index (0 = Saturday) used across the app. */
export function weekIndex(date: Date) {
  return (date.getDay() + 1) % 7;
}

export function formatJalali(
  iso: string | Date,
  locale: "fa" | "en" = "fa",
  options: { withWeekday?: boolean; numeric?: boolean; short?: boolean } = {},
) {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  const { jy, jm, jd } = toJalaali(date);
  const monthName =
    locale === "fa" ? JALALI_MONTHS_FA[jm - 1] : JALALI_MONTHS_EN[jm - 1];
  const year = locale === "fa" ? jy.toLocaleString("fa-IR", { useGrouping: false }) : String(jy);
  const day = locale === "fa" ? jd.toLocaleString("fa-IR", { useGrouping: false }) : String(jd);
  if (options.numeric) return locale === "fa" ? `${year}/${jm.toLocaleString("fa-IR", { useGrouping: false })}/${day}` : `${year}/${jm}/${day}`;
  const weekday = options.withWeekday
    ? `${(locale === "fa" ? JALALI_WEEKDAYS_FA : JALALI_WEEKDAYS_EN)[weekIndex(date)]}، `
    : "";
  if (options.short) return `${weekday}${day} ${monthName}`;
  return `${weekday}${day} ${monthName} ${year}`;
}

export function jalaliMonthGrid(jy: number, jm: number) {
  const first = toGregorian(jy, jm, 1);
  const firstDate = new Date(first.gy, first.gm - 1, first.gd);
  const offset = weekIndex(firstDate);
  const total = jalaaliMonthLength(jy, jm);
  const cells: Array<{ jd: number; date: Date } | null> = [];
  for (let i = 0; i < offset; i += 1) cells.push(null);
  for (let jd = 1; jd <= total; jd += 1) {
    const g = toGregorian(jy, jm, jd);
    cells.push({ jd, date: new Date(g.gy, g.gm - 1, g.gd) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
