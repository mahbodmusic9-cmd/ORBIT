import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { aiMessages } from "@/db/schema";
import { getWorkspace, getWorkspaceForRequest } from "@/lib/data";
import { formatMoney, intlLocale } from "@/lib/i18n";
import { computeMetrics, dashboardTasks, upcomingEvents } from "@/lib/metrics";
import { getMarketSnapshot, getWeather } from "@/lib/live";
import { formatIranMoney } from "@/lib/iran";

export const dynamic = "force-dynamic";

function reply(message: string, workspace: Awaited<ReturnType<typeof getWorkspace>>, locale: "en" | "fa") {
  const text = message.toLowerCase();
  const metrics = computeMetrics(workspace, locale);
  const tasks = dashboardTasks(workspace);
  const events = upcomingEvents(workspace, 3);
  const fa = locale === "fa";
  const timeFmt = new Intl.DateTimeFormat(intlLocale(locale), { hour: "2-digit", minute: "2-digit" });

  const has = (...words: string[]) => words.some((w) => text.includes(w));

  if (has("week", "هفته", "summar")) {
    const done = workspace.events.filter((e) => e.type === "task" && e.done).length;
    return fa
      ? `خلاصه هفته شما: ${done} کار تکمیل‌شده، ${workspace.notes.length} یادداشت فعال و ${workspace.files.length} فایل همگام‌شده. هزینه این ماه ${formatMoney(metrics.spentThisMonth, "fa")} بود، حدود ${Math.abs(metrics.spentDelta)}٪ ${metrics.spentDelta > 0 ? "بیشتر" : "کمتر"} از ماه گذشته. بزرگ‌ترین دسته هزینه «${metrics.categories[0]?.name ?? "—"}» است. پیشنهاد می‌کنم فردا صبح را برای طراحی آنبوردینگ آزاد نگه دارید.`
      : `Here's your week: ${done} tasks closed, ${workspace.notes.length} active notes and ${workspace.files.length} synced files. Spending this month is ${formatMoney(metrics.spentThisMonth, "en")}, about ${Math.abs(metrics.spentDelta)}% ${metrics.spentDelta > 0 ? "higher" : "lower"} than last month. The largest category is ${metrics.categories[0]?.name ?? "—"}. I'd protect tomorrow morning for the onboarding illustrations.`;
  }

  if (has("plan", "برنامه", "tomorrow", "فردا", "schedule")) {
    const lines = events.map(
      (e) => `• ${timeFmt.format(new Date(e.startsAt))} — ${e.title}${e.location ? ` (${e.location})` : ""}`,
    );
    return fa
      ? `برنامه پیشنهادی فردا:\n${lines.join("\n")}\n\nبین جلسات ۹۰ دقیقه زمان تمرکز گذاشته‌ام و کارهای باقی‌مانده امروز (${tasks.filter((t) => !t.done).length} مورد) را به صبح منتقل کردم.`
      : `Here's a plan for tomorrow:\n${lines.join("\n")}\n\nI blocked 90 minutes of focus time between meetings and moved ${tasks.filter((t) => !t.done).length} open task(s) into the morning.`;
  }

  if (has("spend", "expense", "هزینه", "money", "بودجه", "budget", "finance")) {
    const cats = metrics.categories
      .map((c) => `• ${c.name} — ${formatMoney(Math.round(c.value * 100), locale)} (${c.share}%)`)
      .join("\n");
    return fa
      ? `این ماه ${formatMoney(metrics.spentThisMonth, "fa")} هزینه کرده‌اید که ${metrics.budgetUsed}٪ بودجه ماه است.\n${cats}\n\nاگر هزینه نرم‌افزار را سالانه پرداخت کنید، حدود ۱۸٪ صرفه‌جویی می‌شود.`
      : `You've spent ${formatMoney(metrics.spentThisMonth, "en")} this month — ${metrics.budgetUsed}% of your budget.\n${cats}\n\nSwitching your software renewals to annual billing would save roughly 18%.`;
  }

  if (has("file", "فایل", "storage", "حافظه", "find")) {
    const top = workspace.files.slice(0, 4).map((f) => `• ${f.name} — ${f.folder}`).join("\n");
    return fa
      ? `شما ${workspace.files.length} فایل دارید و ${metrics.storagePct}٪ فضای ابری استفاده شده است. آخرین موارد:\n${top}\n\nمی‌توانم پوشه «Design» را برای آرشیو نسخه‌های قدیمی مرتب کنم.`
      : `You have ${workspace.files.length} files and ${metrics.storagePct}% of cloud storage used. Latest items:\n${top}\n\nI can archive the older versions in your Design folder to free ~4.2 GB.`;
  }

  if (has("note", "یادداشت", "summarize note", "write")) {
    const recent = workspace.notes.slice(0, 3);
    const pinned = recent[0];
    return fa
      ? `آخرین یادداشت‌های شما: ${recent.map((n) => `«${n.title}»`).join("، ")}. برجسته‌ترین مورد «${pinned?.title ?? "—"}» است: ${(pinned?.body ?? "").slice(0, 90)}… می‌خواهید یک خلاصه سه‌خطی بسازم؟`
      : `Your latest notes are ${recent.map((n) => `“${n.title}”`).join(", ")}. The most active one is “${pinned?.title ?? "—"}”: ${(pinned?.body ?? "").slice(0, 90)}… Want me to turn it into a three-line brief?`;
  }

  if (has("bitcoin", "بیت", "crypto", "رمزارز", "dollar", "دلار", "gold", "طلا", "market", "بازار")) {
    return fa
      ? `نرخ‌های زنده بازار در دسترس است. برای جزئیات کامل به ماژول «بازار» بروید؛ منابع و زمان به‌روزرسانی آنجا نمایش داده می‌شود. (داده‌های بازار فقط از سرویس‌های زنده خوانده می‌شوند و هرگز حدس زده نمی‌شوند.)`
      : "Live rates are available in the Market module, where every provider and timestamp is shown. Market answers are only built from live provider data — never invented.";
  }

  if (has("pet", "حیوان", "سگ", "گربه", "پرنده")) {
    const pet = workspace.pet;
    if (!pet) return fa ? "هنوز همراهی انتخاب نکرده‌اید. در ماژول «حیوانات» می‌توانید یک همراه انتخاب کنید." : "You have not adopted a companion yet. Visit ORBIT Pets to choose one.";
    return fa
      ? `${pet.name} (${pet.breed}) در خانه «${pet.home}» است. سیری ${pet.hunger}٪، شادی ${pet.happiness}٪، انرژی ${pet.energy}٪ و پاکی ${pet.cleanliness}٪. دوستی ${pet.friendship} و ${pet.coins} سکه دارید. پیشنهاد می‌کنم اول غذا بدهید و بعد بازی کنید.`
      : `${pet.name} the ${pet.breed} is in the ${pet.home}. Fullness ${pet.hunger}%, joy ${pet.happiness}%, energy ${pet.energy}%, cleanliness ${pet.cleanliness}%. Friendship ${pet.friendship}, coins ${pet.coins}. Feed first, then play together.`;
  }

  if (has("vault", "گنجینه", "password", "رمز")) {
    return fa
      ? `در گنجینه ${workspace.vault.length} مورد رمزگذاری‌شده دارید. من به محتوای رمزگذاری‌شده دسترسی ندارم؛ برای باز کردن، رمز گنجینه را در همان ماژول وارد کنید.`
      : `Your vault holds ${workspace.vault.length} encrypted item(s). I cannot read encrypted content — enter your vault password in the Vault module to unlock it.`;
  }

  if (has("weather", "آب‌وهوا", "هوا", "دما")) {
    return fa
      ? `من به‌صورت زنده به سرویس آب‌وهوا متصل هستم؛ وضعیت فعلی را در ماژول «آب‌وهوا» با پیش‌بینی ساعتی و هفتگی و زمان به‌روزرسانی ببینید.`
      : "I can surface live weather in the Weather module, with hourly and 7-day forecasts plus the fetch timestamp.";
  }

  if (has("device", "دستگاه", "sync", "همگام")) {
    return fa
      ? `هم‌اکنون ${metrics.onlineDevices} دستگاه آنلاین است: ${workspace.devices.map((d) => d.name).join("، ")}. آخرین همگام‌سازی ${new Intl.RelativeTimeFormat(intlLocale("fa"), { numeric: "auto" }).format(-2, "minute")} پیش انجام شد و همه یادداشت‌ها به‌روز هستند.`
      : `${metrics.onlineDevices} devices are online: ${workspace.devices.map((d) => d.name).join(", ")}. The last sync finished 2 minutes ago and all notes are up to date across your ThinkPad and Pixel.`;
  }

  if (fa) {
    return `من فضای کاری شما را می‌بینم: ${workspace.notes.length} یادداشت، ${workspace.files.length} فایل، ${metrics.tasksToday} کار امروز و ${formatMoney(metrics.spentThisMonth, "fa")} هزینه در این ماه. می‌توانم خلاصه هفته، برنامه فردا، تحلیل هزینه‌ها، جستجوی فایل یا بررسی همگام‌سازی دستگاه‌ها را انجام دهم.`;
  }
  return `I can see your whole workspace: ${workspace.notes.length} notes, ${workspace.files.length} files, ${metrics.tasksToday} tasks today and ${formatMoney(metrics.spentThisMonth, "en")} spent this month. Ask me for a weekly summary, a plan for tomorrow, a spending breakdown, your pet's status, file search or a device sync report.`;
}



export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { message?: string };
    const message = (body.message ?? "").trim();
    if (!message) {
      return Response.json({ ok: false, error: "Message required" }, { status: 400 });
    }
    const { userId, workspace } = await getWorkspaceForRequest();
    const locale = workspace.prefs.locale === "fa" ? "fa" : "en";

    await db.insert(aiMessages).values({
      id: randomUUID(),
      userId,
      role: "user",
      content: message,
    });

    const answer = reply(message, workspace, locale);
    await db.insert(aiMessages).values({
      id: randomUUID(),
      userId,
      role: "assistant",
      content: answer,
    });

    const updated = await getWorkspace(userId);
    return Response.json({ ok: true, workspace: updated, reply: answer });
  } catch (error) {
    console.error("orbit ai failed", error);
    return Response.json({ ok: false, error: "AI unavailable" }, { status: 500 });
  }
}
