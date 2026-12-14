import { intlLocale } from "./i18n";
import type { Locale, Workspace } from "./types";

export type MonthPoint = { key: string; label: string; income: number; spend: number };
export type CategorySlice = { name: string; value: number; share: number; color: string };

export type Metrics = {
  spentThisMonth: number;
  incomeThisMonth: number;
  balance: number;
  monthlyBudget: number;
  budgetUsed: number;
  series: MonthPoint[];
  categories: CategorySlice[];
  tasksToday: number;
  tasksDoneToday: number;
  taskProgress: number;
  unread: number;
  storageUsedGb: number;
  storageTotalGb: number;
  storagePct: number;
  onlineDevices: number;
  spentDelta: number;
};

const CATEGORY_COLORS: Record<string, string> = {
  Housing: "#2B5FE0",
  Software: "#7B61FF",
  Dining: "#23B58C",
  Groceries: "#F0A34A",
  Transport: "#6690FF",
  Electronics: "#E8657A",
  Learning: "#1A2F63",
  Health: "#9A85FF",
  Travel: "#4FC3F7",
  Salary: "#23B58C",
  Freelance: "#2B5FE0",
};

function startOfMonth(date: Date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function computeMetrics(ws: Workspace, locale: Locale): Metrics {
  const now = new Date();
  const monthKeys: string[] = [];
  const series: MonthPoint[] = [];
  const labelFmt = new Intl.DateTimeFormat(intlLocale(locale), {
    month: "short",
  });

  for (let i = 5; i >= 0; i -= 1) {
    const d = startOfMonth(now, -i);
    const key = monthKey(d);
    monthKeys.push(key);
    series.push({ key, label: labelFmt.format(d), income: 0, spend: 0 });
  }

  let spentThisMonth = 0;
  let incomeThisMonth = 0;
  let balance = 0;
  let prevSpent = 0;
  const categoryTotals = new Map<string, number>();
  const currentKey = monthKey(now);
  const prevKey = monthKey(startOfMonth(now, -1));

  for (const tx of ws.transactions) {
    const amount = tx.amountCents / 100;
    const date = new Date(tx.occurredAt);
    const key = monthKey(date);
    const point = series.find((p) => p.key === key);
    if (point) {
      if (tx.direction === "in") point.income += amount;
      else point.spend += amount;
    }
    if (tx.direction === "in") balance += amount;
    else balance -= amount;

    if (key === currentKey) {
      if (tx.direction === "out") {
        spentThisMonth += amount;
        categoryTotals.set(tx.category, (categoryTotals.get(tx.category) ?? 0) + amount);
      } else {
        incomeThisMonth += amount;
      }
    }
    if (key === prevKey && tx.direction === "out") prevSpent += amount;
  }

  const totalCategorized = [...categoryTotals.values()].reduce((a, b) => a + b, 0) || 1;
  const categories: CategorySlice[] = [...categoryTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({
      name,
      value,
      share: Math.round((value / totalCategorized) * 100),
      color: CATEGORY_COLORS[name] ?? "#6690FF",
    }));

  const today = new Date();
  const sameDay = (iso: string) => {
    const d = new Date(iso);
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };
  const tasks = ws.events.filter((e) => e.type === "task" && sameDay(e.startsAt));
  const tasksDoneToday = tasks.filter((t) => t.done).length;

  const storageUsedGb = ws.user.storageUsedGb;
  const storageTotalGb = ws.user.storageTotalGb;
  const monthlyBudget = 2400;

  return {
    spentThisMonth: Math.round(spentThisMonth * 100),
    incomeThisMonth: Math.round(incomeThisMonth * 100),
    balance: Math.round(balance * 100),
    monthlyBudget,
    budgetUsed: Math.min(100, Math.round((spentThisMonth / monthlyBudget) * 100)),
    series,
    categories,
    tasksToday: tasks.length,
    tasksDoneToday,
    taskProgress: tasks.length ? Math.round((tasksDoneToday / tasks.length) * 100) : 100,
    unread: ws.notifications.filter((n) => !n.read).length,
    storageUsedGb,
    storageTotalGb,
    storagePct: Math.round((storageUsedGb / storageTotalGb) * 100),
    onlineDevices: ws.devices.filter((d) => d.status === "online").length,
    spentDelta: prevSpent ? Math.round(((spentThisMonth - prevSpent) / prevSpent) * 100) : 0,
  };
}

export function dashboardTasks(ws: Workspace) {
  const today = new Date();
  const list = ws.events.filter((e) => {
    if (e.type !== "task") return false;
    const d = new Date(e.startsAt);
    return (
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate()
    );
  });
  return list.length ? list : ws.events.filter((e) => e.type === "task").slice(0, 5);
}

export function upcomingEvents(ws: Workspace, limit = 4) {
  const list = ws.events
    .filter((e) => e.type === "event" && new Date(e.startsAt).getTime() >= Date.now() - 3_600_000)
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  return (list.length ? list : ws.events.filter((e) => e.type === "event")).slice(0, limit);
}
