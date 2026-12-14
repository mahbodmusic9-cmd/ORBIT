import { createHash, randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import {
  activities,
  aiMessages,
  devices,
  events,
  files,
  notes,
  notifications,
  settings,
  transactions,
  users,
} from "@/db/schema";
import { DEMO_EMAIL, DEMO_PASSWORD } from "./types";

export function hashPassword(password: string) {
  return createHash("sha256").update(`orbit::${password}`).digest("hex");
}

const DAY = 86_400_000;

function atOffset(days: number, hour = 9, minute = 0) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

let seedPromise: Promise<string> | null = null;

export async function ensureSeed(): Promise<string> {
  if (!seedPromise) {
    seedPromise = seedDemo().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

async function seedDemo(): Promise<string> {
  const existing = await db.select({ id: users.id }).from(users).limit(1);
  if (existing[0]) return existing[0].id;

  const userId = randomUUID();

  await db.insert(users).values({
    id: userId,
    name: "Sara Ahmadi",
    email: DEMO_EMAIL,
    passwordHash: hashPassword(DEMO_PASSWORD),
    role: "Product Designer",
    plan: "Orbit Pro",
    locale: "fa",
    storageUsedGb: 139,
    storageTotalGb: 256,
    createdAt: new Date(Date.now() - 240 * DAY),
  });

  await db.insert(settings).values({
    userId,
    theme: "light",
    accent: "blue",
    calendarSystem: "jalali",
    currency: "toman",
    city: "tehran",
    widgets: JSON.stringify(["clock", "market", "weather", "tasks", "pet", "storage"]),
    favorites: JSON.stringify(["crypto:bitcoin", "fx:usd", "metal:gold18"]),
  });

  await db.insert(notes).values([
    {
      id: randomUUID(),
      userId,
      title: "Orbit 2.0 — design principles",
      body: "Calm surfaces. One accent at a time. Let hierarchy do the talking and keep every card breathing.\n\n• White and soft gray base\n• Navy for focus moments\n• Blue → violet for momentum",
      tag: "Design",
      pinned: true,
      updatedAt: new Date(Date.now() - 40 * 60_000),
    },
    {
      id: randomUUID(),
      userId,
      title: "Weekly review · product sync",
      body: "Ship the new storage insights card. Revisit onboarding step 2 — the illustration needs more air. Ask Sara for the new icon set.",
      tag: "Work",
      pinned: false,
      updatedAt: new Date(Date.now() - 5 * 3600_000),
    },
    {
      id: randomUUID(),
      userId,
      title: "ایده‌های رابط فارسی",
      body: "فاصله‌گذاری کارت‌ها در حالت راست‌به‌چپ بازبینی شود. اعداد فارسی در نمودارها و تاریخ شمسی در تقویم نمایش داده شود.",
      tag: "Product",
      pinned: false,
      updatedAt: new Date(Date.now() - 26 * 3600_000),
    },
    {
      id: randomUUID(),
      userId,
      title: "Q3 budget checkpoints",
      body: "Design tools: $420 / quarter. Cloud: $96 / year. Keep the monthly spend under $2,400 and move the surplus to savings on the 28th.",
      tag: "Finance",
      pinned: false,
      updatedAt: new Date(Date.now() - 2 * DAY),
    },
    {
      id: randomUUID(),
      userId,
      title: "Reading list",
      body: "The Design of Everyday Things — chapter 4. Refactoring UI. Building a second brain, part two.",
      tag: "Personal",
      pinned: false,
      updatedAt: new Date(Date.now() - 3 * DAY),
    },
    {
      id: randomUUID(),
      userId,
      title: "Orbit AI prompt library",
      body: "Summarize my week → 5 bullets. Plan tomorrow around my 10:30 review. Find the latest brand files and list what changed.",
      tag: "AI",
      pinned: false,
      updatedAt: new Date(Date.now() - 4 * DAY),
    },
  ]);

  await db.insert(files).values([
    { userId, name: "Orbit Design System", kind: "folder", folder: "Design", sizeMb: 1240, starred: true, updatedAt: new Date(Date.now() - 2 * 3600_000) },
    { userId, name: "Orbit 2.0 — Brand Guide.pdf", kind: "pdf", folder: "Design", sizeMb: 18, starred: true, updatedAt: new Date(Date.now() - 3 * 3600_000) },
    { userId, name: "Desktop dashboard.fig", kind: "design", folder: "Design", sizeMb: 46, starred: false, updatedAt: new Date(Date.now() - 8 * 3600_000) },
    { userId, name: "Android flows.fig", kind: "design", folder: "Design", sizeMb: 39, starred: false, updatedAt: new Date(Date.now() - 26 * 3600_000) },
    { userId, name: "Q3 financial report.xlsx", kind: "sheet", folder: "Documents", sizeMb: 4, starred: false, updatedAt: new Date(Date.now() - 2 * DAY) },
    { userId, name: "Product roadmap 2026.docx", kind: "doc", folder: "Documents", sizeMb: 2, starred: true, updatedAt: new Date(Date.now() - 3 * DAY) },
    { userId, name: "Research synthesis.pdf", kind: "pdf", folder: "Documents", sizeMb: 12, starred: false, updatedAt: new Date(Date.now() - 5 * DAY) },
    { userId, name: "Team offsite — lake.jpg", kind: "image", folder: "Photos", sizeMb: 7, starred: false, updatedAt: new Date(Date.now() - 6 * DAY) },
    { userId, name: "Brand wallpaper 4k.png", kind: "image", folder: "Photos", sizeMb: 14, starred: false, updatedAt: new Date(Date.now() - 9 * DAY) },
    { userId, name: "Onboarding walkthrough.mp4", kind: "video", folder: "Photos", sizeMb: 128, starred: false, updatedAt: new Date(Date.now() - 12 * DAY) },
    { userId, name: "orbit-desktop-installer.exe", kind: "archive", folder: "Downloads", sizeMb: 84, starred: false, updatedAt: new Date(Date.now() - 4 * 3600_000) },
    { userId, name: "orbit-android-release.apk", kind: "archive", folder: "Downloads", sizeMb: 46, starred: false, updatedAt: new Date(Date.now() - 5 * 3600_000) },
    { userId, name: "api-contracts.ts", kind: "code", folder: "Downloads", sizeMb: 1, starred: false, updatedAt: new Date(Date.now() - 4 * DAY) },
    { userId, name: "Voice memo — launch notes.m4a", kind: "audio", folder: "Downloads", sizeMb: 6, starred: false, updatedAt: new Date(Date.now() - 7 * DAY) },
  ]);

  await db.insert(events).values([
    { userId, title: "Design review · Dashboard v2", kind: "meeting", type: "event", startsAt: atOffset(0, 10, 30), location: "Google Meet", done: false },
    { userId, title: "Deep work · Motion studies", kind: "focus", type: "event", startsAt: atOffset(0, 14, 0), location: null, done: false },
    { userId, title: "Call with Amir — sync API", kind: "meeting", type: "event", startsAt: atOffset(0, 17, 15), location: "Zoom", done: false },
    { userId, title: "Renew Figma organization", kind: "finance", type: "event", startsAt: atOffset(1, 9, 0), location: null, done: false },
    { userId, title: "Flight to Istanbul", kind: "travel", type: "event", startsAt: atOffset(4, 7, 40), location: "IKA · Terminal 3", done: false },
    { userId, title: "Quarterly planning workshop", kind: "meeting", type: "event", startsAt: atOffset(7, 11, 0), location: "Studio B", done: false },
    { userId, title: "Morning pages", kind: "personal", type: "event", startsAt: atOffset(2, 8, 0), location: null, done: false },
    { userId, title: "Finish onboarding illustrations", kind: "focus", type: "task", startsAt: atOffset(0, 9, 0), location: null, done: true },
    { userId, title: "Review Persian typography build", kind: "meeting", type: "task", startsAt: atOffset(0, 11, 0), location: null, done: false },
    { userId, title: "Ship file manager icons", kind: "focus", type: "task", startsAt: atOffset(0, 15, 0), location: null, done: false },
    { userId, title: "Back up Q3 research", kind: "personal", type: "task", startsAt: atOffset(0, 18, 0), location: null, done: false },
    { userId, title: "Approve cloud invoice", kind: "finance", type: "task", startsAt: atOffset(0, 19, 0), location: null, done: true },
  ]);

  await db.insert(transactions).values([
    { userId, title: "Monthly salary", category: "Salary", amountCents: 640000, direction: "in", occurredAt: atOffset(-2) },
    { userId, title: "Figma organization", category: "Software", amountCents: 42000, direction: "out", occurredAt: atOffset(-1) },
    { userId, title: "Nespresso capsules", category: "Groceries", amountCents: 8400, direction: "out", occurredAt: atOffset(-2) },
    { userId, title: "Cloud storage", category: "Software", amountCents: 9600, direction: "out", occurredAt: atOffset(-4) },
    { userId, title: "Freelance — brand sprint", category: "Freelance", amountCents: 185000, direction: "in", occurredAt: atOffset(-6) },
    { userId, title: "Train pass", category: "Transport", amountCents: 6200, direction: "out", occurredAt: atOffset(-8) },
    { userId, title: "Studio rent", category: "Housing", amountCents: 138000, direction: "out", occurredAt: atOffset(-11) },
    { userId, title: "Dinner with team", category: "Dining", amountCents: 18600, direction: "out", occurredAt: atOffset(-13) },
    { userId, title: "Bookstore", category: "Learning", amountCents: 5400, direction: "out", occurredAt: atOffset(-15) },
    { userId, title: "Gym membership", category: "Health", amountCents: 9800, direction: "out", occurredAt: atOffset(-18) },
    { userId, title: "Apple Store — keyboard", category: "Electronics", amountCents: 24900, direction: "out", occurredAt: atOffset(-22) },
    { userId, title: "Consulting retainer", category: "Freelance", amountCents: 210000, direction: "in", occurredAt: atOffset(-34) },
    { userId, title: "Studio rent", category: "Housing", amountCents: 138000, direction: "out", occurredAt: atOffset(-41) },
    { userId, title: "Flight booking", category: "Travel", amountCents: 64500, direction: "out", occurredAt: atOffset(-48) },
    { userId, title: "Monthly salary", category: "Salary", amountCents: 640000, direction: "in", occurredAt: atOffset(-58) },
    { userId, title: "Cloud storage", category: "Software", amountCents: 9600, direction: "out", occurredAt: atOffset(-64) },
    { userId, title: "Adobe Creative Cloud", category: "Software", amountCents: 32000, direction: "out", occurredAt: atOffset(-71) },
    { userId, title: "New headphones", category: "Electronics", amountCents: 39900, direction: "out", occurredAt: atOffset(-79) },
    { userId, title: "Workshop tickets", category: "Learning", amountCents: 15000, direction: "out", occurredAt: atOffset(-88) },
    { userId, title: "Groceries", category: "Groceries", amountCents: 21400, direction: "out", occurredAt: atOffset(-95) },
  ]);

  await db.insert(devices).values([
    { userId, name: "Sara — ThinkPad X1", platform: "windows", os: "Windows 11 Pro · 24H2", battery: 78, storageUsedGb: 312, storageTotalGb: 512, status: "online", isCurrent: true, lastSyncAt: new Date(Date.now() - 60_000) },
    { userId, name: "Pixel 9 Pro", platform: "android", os: "Android 16", battery: 64, storageUsedGb: 118, storageTotalGb: 256, status: "online", isCurrent: false, lastSyncAt: new Date(Date.now() - 9 * 60_000) },
    { userId, name: "Galaxy Tab S10", platform: "android", os: "Android 15 · One UI 7", battery: 22, storageUsedGb: 84, storageTotalGb: 128, status: "idle", isCurrent: false, lastSyncAt: new Date(Date.now() - 5 * 3600_000) },
  ]);

  await db.insert(notifications).values([
    { userId, title: "Android build 3.0.4 is live", body: "The new dashboard and Persian typography are now available on your Pixel.", kind: "release", read: false, createdAt: new Date(Date.now() - 12 * 60_000) },
    { userId, title: "Design review in 25 minutes", body: "Dashboard v2 · Google Meet with Ava and Nima.", kind: "calendar", read: false, createdAt: new Date(Date.now() - 32 * 60_000) },
    { userId, title: "Storage synced", body: "1.4 GB of files were synchronized across 3 devices.", kind: "sync", read: true, createdAt: new Date(Date.now() - 3 * 3600_000) },
    { userId, title: "Figma invoice paid", body: "$420.00 charged to your Orbit wallet.", kind: "finance", read: true, createdAt: new Date(Date.now() - 26 * 3600_000) },
  ]);

  await db.insert(activities).values([
    { userId, title: "Synced dashboard to Pixel 9 Pro", kind: "sync", createdAt: new Date(Date.now() - 9 * 60_000) },
    { userId, title: "Edited “Orbit 2.0 — design principles”", kind: "note", createdAt: new Date(Date.now() - 40 * 60_000) },
    { userId, title: "Added 3 files to Design", kind: "file", createdAt: new Date(Date.now() - 2 * 3600_000) },
    { userId, title: "Completed “Approve cloud invoice”", kind: "task", createdAt: new Date(Date.now() - 5 * 3600_000) },
    { userId, title: "ORBIT AI summarized your week", kind: "ai", createdAt: new Date(Date.now() - 21 * 3600_000) },
  ]);

  await db.insert(aiMessages).values([
    {
      userId,
      role: "assistant",
      content:
        "Good morning, Sara. You have 3 meetings, 4 tasks and a $312.40 spend gap against last month. Your design files synced from the ThinkPad to Pixel 9 Pro an hour ago. Want a plan for today?",
      createdAt: new Date(Date.now() - 30 * 60_000),
    },
    {
      userId,
      role: "user",
      content: "Summarize my week and plan tomorrow.",
      createdAt: new Date(Date.now() - 26 * 60_000),
    },
    {
      userId,
      role: "assistant",
      content:
        "This week: 12 tasks closed, 3 design reviews, $2,181 spent (mostly Housing and Software). Tomorrow I'd protect 09:00–11:00 for onboarding illustrations, then prep the quarterly planning notes before your 11:00 workshop. I can draft that note for you.",
      createdAt: new Date(Date.now() - 25 * 60_000),
    },
  ]);

  // Fail-safe in case another instance seeded concurrently.
  await db.execute(sql`select 1`);
  return userId;
}
