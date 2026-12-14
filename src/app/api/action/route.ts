import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  activities,
  aiMessages,
  devices,
  events,
  files,
  goals,
  notes,
  notifications,
  pets,
  priceAlerts,
  settings,
  transactions,
  users,
} from "@/db/schema";
import { getWorkspace } from "@/lib/data";
import { resolveUser } from "@/lib/session";

export const dynamic = "force-dynamic";

type Payload = Record<string, unknown>;

const str = (p: Payload, key: string, fallback = "") =>
  typeof p[key] === "string" ? (p[key] as string) : fallback;
const num = (p: Payload, key: string, fallback = 0) => {
  const value = Number(p[key]);
  return Number.isFinite(value) ? value : fallback;
};
const bool = (p: Payload, key: string, fallback = false) =>
  typeof p[key] === "boolean" ? (p[key] as boolean) : fallback;

async function logActivity(userId: string, title: string, kind: string) {
  await db.insert(activities).values({ userId, title, kind });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { type?: string; payload?: Payload };
    const type = body.type ?? "";
    const p = body.payload ?? {};
    const { row } = await resolveUser();
    const userId = row.id;

    switch (type) {
      case "createNote": {
        await db.insert(notes).values({
          userId,
          title: str(p, "title").trim() || "Untitled note",
          body: str(p, "body"),
          tag: str(p, "tag", "Personal"),
        });
        await logActivity(userId, `Created note “${str(p, "title").trim() || "Untitled note"}”`, "note");
        break;
      }
      case "updateNote": {
        const id = str(p, "id");
        if (!id) break;
        await db
          .update(notes)
          .set({
            title: str(p, "title").trim() || "Untitled note",
            body: str(p, "body"),
            tag: str(p, "tag", "Personal"),
            updatedAt: new Date(),
          })
          .where(and(eq(notes.id, id), eq(notes.userId, userId)));
        break;
      }
      case "deleteNote": {
        const id = str(p, "id");
        if (id) await db.delete(notes).where(and(eq(notes.id, id), eq(notes.userId, userId)));
        break;
      }
      case "togglePin": {
        const id = str(p, "id");
        const rows = await db
          .select({ pinned: notes.pinned })
          .from(notes)
          .where(and(eq(notes.id, id), eq(notes.userId, userId)))
          .limit(1);
        if (rows[0]) {
          await db
            .update(notes)
            .set({ pinned: !rows[0].pinned })
            .where(and(eq(notes.id, id), eq(notes.userId, userId)));
        }
        break;
      }
      case "toggleStarFile": {
        const id = str(p, "id");
        const rows = await db
          .select({ starred: files.starred })
          .from(files)
          .where(and(eq(files.id, id), eq(files.userId, userId)))
          .limit(1);
        if (rows[0]) {
          await db
            .update(files)
            .set({ starred: !rows[0].starred, updatedAt: new Date() })
            .where(and(eq(files.id, id), eq(files.userId, userId)));
        }
        break;
      }
      case "deleteFile": {
        const id = str(p, "id");
        if (id) await db.delete(files).where(and(eq(files.id, id), eq(files.userId, userId)));
        break;
      }
      case "createFolder": {
        const name = str(p, "name").trim() || "New folder";
        await db.insert(files).values({
          userId,
          name,
          kind: "folder",
          folder: str(p, "folder", "Documents"),
          sizeMb: 0,
          starred: false,
        });
        await logActivity(userId, `Created folder “${name}”`, "file");
        break;
      }
      case "uploadFile": {
        await db.insert(files).values({
          userId,
          name: str(p, "name").trim() || "Untitled file",
          kind: str(p, "kind", "doc"),
          folder: str(p, "folder", "Documents"),
          sizeMb: Math.max(1, Math.round(num(p, "sizeMb", 3))),
        });
        await logActivity(userId, `Added “${str(p, "name").trim() || "file"}” to files`, "file");
        break;
      }
      case "toggleTask": {
        const id = str(p, "id");
        const rows = await db
          .select({ done: events.done, title: events.title, type: events.type })
          .from(events)
          .where(and(eq(events.id, id), eq(events.userId, userId)))
          .limit(1);
        if (rows[0]) {
          await db
            .update(events)
            .set({ done: !rows[0].done })
            .where(and(eq(events.id, id), eq(events.userId, userId)));
          if (!rows[0].done) {
            await logActivity(userId, `Completed “${rows[0].title}”`, "task");
          }
        }
        break;
      }
      case "addTask": {
        const title = str(p, "title").trim();
        if (!title) break;
        await db.insert(events).values({
          userId,
          title,
          kind: "focus",
          type: "task",
          startsAt: new Date(),
        });
        await logActivity(userId, `Added task “${title}”`, "task");
        break;
      }
      case "addEvent": {
        const title = str(p, "title").trim();
        if (!title) break;
        const start = str(p, "startsAt");
        await db.insert(events).values({
          userId,
          title,
          kind: str(p, "kind", "meeting"),
          type: "event",
          startsAt: start ? new Date(start) : new Date(),
          location: str(p, "location") || null,
        });
        await logActivity(userId, `Scheduled “${title}”`, "calendar");
        break;
      }
      case "deleteEvent": {
        const id = str(p, "id");
        if (id) await db.delete(events).where(and(eq(events.id, id), eq(events.userId, userId)));
        break;
      }
      case "addTransaction": {
        const title = str(p, "title").trim();
        const amount = Math.abs(num(p, "amount"));
        if (!title || !amount) break;
        await db.insert(transactions).values({
          userId,
          title,
          category: str(p, "category", "General"),
          amountCents: Math.round(amount * 100),
          direction: str(p, "direction", "out") === "in" ? "in" : "out",
          occurredAt: new Date(),
        });
        await logActivity(userId, `Recorded “${title}”`, "finance");
        break;
      }
      case "deleteTransaction": {
        const id = str(p, "id");
        if (id) {
          await db
            .delete(transactions)
            .where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
        }
        break;
      }
      case "markAllRead": {
        await db
          .update(notifications)
          .set({ read: true })
          .where(eq(notifications.userId, userId));
        break;
      }
      case "markRead": {
        const id = str(p, "id");
        if (id) {
          await db
            .update(notifications)
            .set({ read: true })
            .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
        }
        break;
      }
      case "clearChat": {
        await db.delete(aiMessages).where(eq(aiMessages.userId, userId));
        break;
      }
      case "syncDevices": {
        await db
          .update(devices)
          .set({ lastSyncAt: new Date(), status: "online" })
          .where(eq(devices.userId, userId));
        await logActivity(userId, "Synced all devices with ORBIT Cloud", "sync");
        break;
      }
      case "addDevice": {
        const name = str(p, "name").trim();
        if (!name) break;
        await db.insert(devices).values({
          userId,
          name,
          platform: str(p, "platform", "android") === "windows" ? "windows" : "android",
          os: str(p, "platform", "android") === "windows" ? "Windows 11" : "Android 16",
          battery: 100,
          storageUsedGb: 12,
          storageTotalGb: 256,
          status: "online",
        });
        await logActivity(userId, `Connected ${name}`, "device");
        break;
      }
      case "petAdopt": {
        const species = str(p, "species", "dog");
        const breed = str(p, "breed", "Golden Retriever");
        const name = str(p, "name").trim().slice(0, 40) || "Nova";
        const existing = await db.select({ id: pets.id }).from(pets).where(eq(pets.userId, userId)).limit(1);
        if (existing[0]) {
          await db.update(pets).set({ species, breed, name }).where(eq(pets.userId, userId));
        } else {
          await db.insert(pets).values({ userId, species, breed, name });
        }
        await logActivity(userId, `Adopted ${breed} named ${name}`, "pet");
        break;
      }
      case "petCare": {
        const action = str(p, "care", "feed");
        const rows = await db.select().from(pets).where(eq(pets.userId, userId)).limit(1);
        const pet = rows[0];
        if (!pet) break;
        const clamp = (value: number) => Math.max(0, Math.min(100, value));
        const patch: Record<string, number | Date> = { lastCareAt: new Date() };
        let reward = 3;
        let message = "";
        if (action === "feed") {
          patch.hunger = clamp(pet.hunger + 18);
          patch.happiness = clamp(pet.happiness + 4);
          patch.energy = clamp(pet.energy + 3);
          message = `Fed ${pet.name}`;
        } else if (action === "water") {
          patch.hunger = clamp(pet.hunger + 8);
          patch.cleanliness = clamp(pet.cleanliness + 2);
          patch.energy = clamp(pet.energy + 4);
          message = `Gave ${pet.name} fresh water`;
        } else if (action === "play") {
          patch.happiness = clamp(pet.happiness + 16);
          patch.energy = clamp(pet.energy - 10);
          patch.cleanliness = clamp(pet.cleanliness - 6);
          patch.hunger = clamp(pet.hunger - 5);
          reward = 6;
          message = `Played with ${pet.name}`;
        } else if (action === "pet") {
          patch.happiness = clamp(pet.happiness + 7);
          reward = 2;
          message = `Petted ${pet.name}`;
        } else if (action === "clean") {
          patch.cleanliness = clamp(pet.cleanliness + 26);
          patch.happiness = clamp(pet.happiness + 5);
          patch.energy = clamp(pet.energy - 4);
          reward = 4;
          message = `Cleaned ${pet.name}'s home`;
        } else if (action === "rest") {
          patch.energy = clamp(pet.energy + 22);
          patch.happiness = clamp(pet.happiness + 3);
          message = `${pet.name} took a nap`;
        }
        patch.coins = Math.min(9999, pet.coins + reward);
        patch.friendship = Math.min(100, pet.friendship + (action === "feed" || action === "play" ? 1 : 0));
        await db.update(pets).set(patch).where(eq(pets.userId, userId));
        await logActivity(userId, message, "pet");
        break;
      }
      case "petReward": {
        const rows = await db.select().from(pets).where(eq(pets.userId, userId)).limit(1);
        const pet = rows[0];
        if (!pet) break;
        const last = pet.lastRewardAt ? new Date(pet.lastRewardAt).getTime() : 0;
        if (Date.now() - last < 12 * 60 * 60 * 1000) {
          return Response.json({ ok: false, error: "reward_cooldown", workspace: await getWorkspace(userId) }, { status: 429 });
        }
        await db
          .update(pets)
          .set({ coins: Math.min(9999, pet.coins + 25), lastRewardAt: new Date(), happiness: Math.min(100, pet.happiness + 5) })
          .where(eq(pets.userId, userId));
        await logActivity(userId, `Claimed daily pet reward (+25 coins)`, "pet");
        break;
      }
      case "petHome": {
        await db.update(pets).set({ home: str(p, "home", "garden") }).where(eq(pets.userId, userId));
        break;
      }
      case "createGoal": {
        const title = str(p, "title").trim();
        if (!title) break;
        await db.insert(goals).values({
          userId,
          title,
          horizon: ["week", "month", "year"].includes(str(p, "horizon")) ? str(p, "horizon") : "month",
          target: Math.max(1, Math.round(num(p, "target", 100))),
        });
        await logActivity(userId, `Created goal “${title}”`, "goal");
        break;
      }
      case "updateGoal": {
        const id = str(p, "id");
        if (!id) break;
        const rows = await db.select().from(goals).where(and(eq(goals.id, id), eq(goals.userId, userId))).limit(1);
        if (!rows[0]) break;
        const progress = Math.max(0, Math.min(rows[0].target, Math.round(num(p, "progress", rows[0].progress))));
        const done = progress >= rows[0].target;
        await db.update(goals).set({ progress, done }).where(and(eq(goals.id, id), eq(goals.userId, userId)));
        if (done) await logActivity(userId, `Completed goal “${rows[0].title}”`, "goal");
        break;
      }
      case "deleteGoal": {
        const id = str(p, "id");
        if (id) await db.delete(goals).where(and(eq(goals.id, id), eq(goals.userId, userId)));
        break;
      }
      case "addAlert": {
        const assetKey = str(p, "assetKey");
        const assetLabel = str(p, "assetLabel", assetKey);
        const target = Math.max(0, Math.round(num(p, "target")));
        if (!assetKey || !target) break;
        await db.insert(priceAlerts).values({
          userId,
          assetKey,
          assetLabel: assetLabel.slice(0, 80),
          direction: str(p, "direction", "above") === "below" ? "below" : "above",
          target,
        });
        await logActivity(userId, `Price alert set for ${assetLabel}`, "market");
        break;
      }
      case "deleteAlert": {
        const id = str(p, "id");
        if (id) await db.delete(priceAlerts).where(and(eq(priceAlerts.id, id), eq(priceAlerts.userId, userId)));
        break;
      }
      case "updatePrefs": {
        const patch: Record<string, unknown> = {};
        for (const key of ["theme", "accent", "weekStart"] as const) {
          if (typeof p[key] === "string") patch[key] = p[key];
        }
        for (const key of ["notifications", "sync", "twoFactor", "quietHours", "petReminders"] as const) {
          if (typeof p[key] === "boolean") patch[key] = p[key];
        }
        if (Object.keys(patch).length) {
          await db
            .insert(settings)
            .values({ userId, ...patch })
            .onConflictDoUpdate({ target: settings.userId, set: patch });
        }
        for (const key of ["calendarSystem", "currency", "city"] as const) {
          if (typeof p[key] === "string") patch[key] = p[key];
        }
        for (const key of ["favorites", "widgets"] as const) {
          if (Array.isArray(p[key])) patch[key] = JSON.stringify(p[key]);
        }
        if (typeof p.locale === "string") {
          await db
            .update(users)
            .set({ locale: p.locale === "fa" ? "fa" : "en" })
            .where(eq(users.id, userId));
        }
        break;
      }
      default:
        break;
    }

    const workspace = await getWorkspace(userId);
    return Response.json({ ok: true, workspace });
  } catch (error) {
    console.error("orbit action failed", error);
    return Response.json({ ok: false, error: "Action failed" }, { status: 500 });
  }
}
