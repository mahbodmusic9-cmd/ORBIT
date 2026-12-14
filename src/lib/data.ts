import { randomUUID } from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  activities,
  aiMessages,
  devices,
  events,
  files,
  notes,
  goals,
  notifications,
  pairings,
  pets,
  priceAlerts,
  settings,
  transactions,
  transfers,
  users,
  vaultItems,
} from "@/db/schema";
import { resolveUser } from "./session";
import { ensureSeed } from "./seed";
import type {
  ActivityItem,
  Goal,
  Pairing,
  Pet,
  PriceAlert,
  Transfer,
  VaultMeta,
  WidgetKey,
  AiMessage,
  DeviceItem,
  EventItem,
  FileItem,
  FileKind,
  Locale,
  Note,
  NotificationItem,
  Prefs,
  Transaction,
  UserProfile,
  Workspace,
} from "./types";
import { DEMO_EMAIL } from "./types";

function iso(value: Date | string) {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export async function getWorkspace(userId: string): Promise<Workspace> {
  await ensureUserExtras(userId);
  const [userRows, noteRows, fileRows, eventRows, txRows, deviceRows, notifRows, activityRows, msgRows, prefsRows, goalRows, petRows, vaultRows, transferRows, pairingRows, alertRows] =
    await Promise.all([
      db.select().from(users).where(eq(users.id, userId)).limit(1),
      db.select().from(notes).where(eq(notes.userId, userId)).orderBy(desc(notes.updatedAt)),
      db.select().from(files).where(eq(files.userId, userId)).orderBy(desc(files.updatedAt)),
      db.select().from(events).where(eq(events.userId, userId)).orderBy(asc(events.startsAt)),
      db
        .select()
        .from(transactions)
        .where(eq(transactions.userId, userId))
        .orderBy(desc(transactions.occurredAt)),
      db.select().from(devices).where(eq(devices.userId, userId)).orderBy(desc(devices.isCurrent)),
      db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt)),
      db.select().from(activities).where(eq(activities.userId, userId)).orderBy(desc(activities.createdAt)),
      db.select().from(aiMessages).where(eq(aiMessages.userId, userId)).orderBy(asc(aiMessages.createdAt)),
      db.select().from(settings).where(eq(settings.userId, userId)).limit(1),
      db.select().from(goals).where(eq(goals.userId, userId)).orderBy(asc(goals.createdAt)),
      db.select().from(pets).where(eq(pets.userId, userId)).limit(1),
      db.select().from(vaultItems).where(eq(vaultItems.userId, userId)).orderBy(desc(vaultItems.createdAt)),
      db.select().from(transfers).where(eq(transfers.userId, userId)).orderBy(desc(transfers.createdAt)).limit(40),
      db.select().from(pairings).where(eq(pairings.userId, userId)).orderBy(desc(pairings.createdAt)).limit(10),
      db.select().from(priceAlerts).where(eq(priceAlerts.userId, userId)).orderBy(desc(priceAlerts.createdAt)),
    ]);

  const userRow = userRows[0];

  const profile: UserProfile = {
    id: userRow?.id ?? userId,
    name: userRow?.name ?? "Orbit User",
    email: userRow?.email ?? DEMO_EMAIL,
    role: userRow?.role ?? "Product Designer",
    plan: userRow?.plan ?? "Orbit Pro",
    locale: (userRow?.locale as Locale) ?? "en",
    storageUsedGb: userRow?.storageUsedGb ?? 139,
    storageTotalGb: userRow?.storageTotalGb ?? 256,
    joinedAt: iso(userRow?.createdAt ?? new Date()),
  };

  const prefsRow = prefsRows[0];
  const prefs: Prefs = {
    locale: profile.locale,
    theme: (prefsRow?.theme as Prefs["theme"]) ?? "light",
    accent: (prefsRow?.accent as Prefs["accent"]) ?? "blue",
    notifications: prefsRow?.notifications ?? true,
    sync: prefsRow?.sync ?? true,
    twoFactor: prefsRow?.twoFactor ?? false,
    quietHours: prefsRow?.quietHours ?? true,
    weekStart: (prefsRow?.weekStart as Prefs["weekStart"]) ?? "sat",
    calendarSystem: (prefsRow?.calendarSystem as Prefs["calendarSystem"]) ?? "jalali",
    currency: (prefsRow?.currency as Prefs["currency"]) ?? "toman",
    city: prefsRow?.city ?? "tehran",
    favorites: parseList(prefsRow?.favorites),
    widgets: parseList(prefsRow?.widgets) as WidgetKey[],
    petReminders: prefsRow?.petReminders ?? true,
  };

  const petRow = petRows[0];
  const pet: Pet | null = petRow
    ? {
        id: petRow.id,
        species: petRow.species as Pet["species"],
        breed: petRow.breed,
        name: petRow.name,
        hunger: petRow.hunger,
        happiness: petRow.happiness,
        energy: petRow.energy,
        cleanliness: petRow.cleanliness,
        friendship: petRow.friendship,
        coins: petRow.coins,
        accessories: parseList(petRow.accessories),
        home: petRow.home,
        lastCareAt: iso(petRow.lastCareAt),
        lastRewardAt: petRow.lastRewardAt ? iso(petRow.lastRewardAt) : null,
      }
    : null;

  return {
    user: profile,
    notes: noteRows.map<Note>((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      tag: n.tag,
      pinned: n.pinned,
      updatedAt: iso(n.updatedAt),
    })),
    files: fileRows.map<FileItem>((f) => ({
      id: f.id,
      name: f.name,
      kind: f.kind as FileKind,
      folder: f.folder,
      sizeMb: f.sizeMb,
      starred: f.starred,
      updatedAt: iso(f.updatedAt),
    })),
    events: eventRows.map<EventItem>((e) => ({
      id: e.id,
      title: e.title,
      kind: e.kind as EventItem["kind"],
      type: e.type as EventItem["type"],
      startsAt: iso(e.startsAt),
      location: e.location,
      done: e.done,
    })),
    transactions: txRows.map<Transaction>((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      amountCents: t.amountCents,
      direction: t.direction as Transaction["direction"],
      occurredAt: iso(t.occurredAt),
    })),
    devices: deviceRows.map<DeviceItem>((d) => ({
      id: d.id,
      name: d.name,
      platform: d.platform as DeviceItem["platform"],
      os: d.os,
      battery: d.battery,
      storageUsedGb: d.storageUsedGb,
      storageTotalGb: d.storageTotalGb,
      status: d.status as DeviceItem["status"],
      isCurrent: d.isCurrent,
      lastSyncAt: iso(d.lastSyncAt),
    })),
    notifications: notifRows.map<NotificationItem>((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      kind: n.kind,
      read: n.read,
      createdAt: iso(n.createdAt),
    })),
    activities: activityRows.map<ActivityItem>((a) => ({
      id: a.id,
      title: a.title,
      kind: a.kind,
      createdAt: iso(a.createdAt),
    })),
    messages: msgRows.map<AiMessage>((m) => ({
      id: m.id,
      role: m.role as AiMessage["role"],
      content: m.content,
      createdAt: iso(m.createdAt),
    })),
    prefs,
    goals: goalRows.map<Goal>((g) => ({
      id: g.id,
      title: g.title,
      horizon: g.horizon as Goal["horizon"],
      target: g.target,
      progress: g.progress,
      done: g.done,
    })),
    pet,
    vault: vaultRows.map<VaultMeta>((v) => ({
      id: v.id,
      name: v.name,
      category: v.category as VaultMeta["category"],
      hint: v.hint,
      sizeBytes: v.sizeBytes,
      createdAt: iso(v.createdAt),
    })),
    transfers: transferRows.map<Transfer>((t) => ({
      id: t.id,
      kind: t.kind as Transfer["kind"],
      content: t.content,
      fromDevice: t.fromDevice,
      toDevice: t.toDevice,
      sizeBytes: t.sizeBytes,
      createdAt: iso(t.createdAt),
    })),
    pairings: pairingRows.map<Pairing>((p) => ({
      id: p.id,
      code: p.code,
      deviceName: p.deviceName,
      platform: p.platform as Pairing["platform"],
      claimed: Boolean(p.claimedAt),
      createdAt: iso(p.createdAt),
    })),
    alerts: alertRows.map<PriceAlert>((a) => ({
      id: a.id,
      assetKey: a.assetKey,
      assetLabel: a.assetLabel,
      direction: a.direction as PriceAlert["direction"],
      target: a.target,
    })),
  };
}

function parseList(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

const DEFAULT_WIDGETS: WidgetKey[] = [
  "clock",
  "weather",
  "market",
  "tasks",
  "pet",
  "storage",
];

export async function ensureUserExtras(userId: string) {
  try {
    const [petRows, goalRows] = await Promise.all([
      db.select({ id: pets.id }).from(pets).where(eq(pets.userId, userId)).limit(1),
      db.select({ id: goals.id }).from(goals).where(eq(goals.userId, userId)).limit(1),
    ]);

    if (!petRows[0]) {
      await db.insert(pets).values({
        id: randomUUID(),
        userId,
        species: "dog",
        breed: "Golden Retriever",
        name: "Nova",
        friendship: 3,
      });
    }

    if (!goalRows[0]) {
      await db.insert(goals).values([
        { userId, title: "Finish ORBIT design system", horizon: "month", target: 100, progress: 72 },
        { userId, title: "Read 4 books", horizon: "year", target: 4, progress: 2 },
        { userId, title: "Walk 8,000 steps daily", horizon: "week", target: 7, progress: 5 },
      ]);
    }

    const prefsRow = await db.select().from(settings).where(eq(settings.userId, userId)).limit(1);
    if (!prefsRow[0]) {
      await db.insert(settings).values({
        userId,
        calendarSystem: "jalali",
        currency: "toman",
        city: "tehran",
        widgets: JSON.stringify(DEFAULT_WIDGETS),
        favorites: JSON.stringify(["crypto:bitcoin", "fx:usd", "metal:gold18"]),
      });
    }
  } catch (error) {
    console.error("ensureUserExtras failed", error);
  }
}

export async function getCurrentWorkspace() {
  await ensureSeed();
  const { row, hasSession } = await resolveUser();
  const workspace = await getWorkspace(row.id);
  return { workspace, hasSession, initials: initialsOf(workspace.user.name) };
}

export async function getWorkspaceForRequest() {
  const { row } = await resolveUser();
  const workspace = await getWorkspace(row.id);
  return { userId: row.id, workspace };
}
