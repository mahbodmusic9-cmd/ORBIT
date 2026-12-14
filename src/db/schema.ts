import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("Product Designer"),
  plan: text("plan").notNull().default("Orbit Pro"),
  locale: text("locale").notNull().default("fa"),
  storageUsedGb: integer("storage_used_gb").notNull().default(139),
  storageTotalGb: integer("storage_total_gb").notNull().default(256),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  tag: text("tag").notNull().default("Personal"),
  pinned: boolean("pinned").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const files = pgTable("files", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  name: text("name").notNull(),
  kind: text("kind").notNull().default("doc"),
  folder: text("folder").notNull().default("Documents"),
  sizeMb: integer("size_mb").notNull().default(1),
  starred: boolean("starred").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  title: text("title").notNull(),
  kind: text("kind").notNull().default("meeting"),
  type: text("type").notNull().default("event"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
  location: text("location"),
  done: boolean("done").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  title: text("title").notNull(),
  category: text("category").notNull().default("General"),
  amountCents: integer("amount_cents").notNull().default(0),
  direction: text("direction").notNull().default("out"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
});

export const devices = pgTable("devices", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  name: text("name").notNull(),
  platform: text("platform").notNull().default("windows"),
  os: text("os").notNull().default("Windows 11"),
  battery: integer("battery").notNull().default(100),
  storageUsedGb: integer("storage_used_gb").notNull().default(0),
  storageTotalGb: integer("storage_total_gb").notNull().default(512),
  status: text("status").notNull().default("online"),
  isCurrent: boolean("is_current").notNull().default(false),
  lastSyncAt: timestamp("last_sync_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  kind: text("kind").notNull().default("system"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const activities = pgTable("activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  title: text("title").notNull(),
  kind: text("kind").notNull().default("sync"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiMessages = pgTable("ai_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  role: text("role").notNull().default("assistant"),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  userId: uuid("user_id").primaryKey(),
  theme: text("theme").notNull().default("light"),
  accent: text("accent").notNull().default("blue"),
  notifications: boolean("notifications").notNull().default(true),
  sync: boolean("sync").notNull().default(true),
  twoFactor: boolean("two_factor").notNull().default(false),
  quietHours: boolean("quiet_hours").notNull().default(true),
  weekStart: text("week_start").notNull().default("mon"),
  calendarSystem: text("calendar_system").notNull().default("jalali"),
  currency: text("currency").notNull().default("toman"),
  city: text("city").notNull().default("tehran"),
  favorites: text("favorites").notNull().default("[]"),
  widgets: text("widgets").notNull().default("[]"),
  petReminders: boolean("pet_reminders").notNull().default(true),
});

export type UserRow = typeof users.$inferSelect;
export type NoteRow = typeof notes.$inferSelect;
export type FileRow = typeof files.$inferSelect;
export type EventRow = typeof events.$inferSelect;
export type TransactionRow = typeof transactions.$inferSelect;
export type DeviceRow = typeof devices.$inferSelect;
export type NotificationRow = typeof notifications.$inferSelect;
export type ActivityRow = typeof activities.$inferSelect;
export type AiMessageRow = typeof aiMessages.$inferSelect;
export type SettingsRow = typeof settings.$inferSelect;

export const goals = pgTable("goals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  title: text("title").notNull(),
  horizon: text("horizon").notNull().default("month"),
  target: integer("target").notNull().default(100),
  progress: integer("progress").notNull().default(0),
  done: boolean("done").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const pets = pgTable("pets", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  species: text("species").notNull().default("dog"),
  breed: text("breed").notNull().default("Golden Retriever"),
  name: text("name").notNull().default("Orbit"),
  hunger: integer("hunger").notNull().default(70),
  happiness: integer("happiness").notNull().default(80),
  energy: integer("energy").notNull().default(75),
  cleanliness: integer("cleanliness").notNull().default(85),
  friendship: integer("friendship").notNull().default(1),
  coins: integer("coins").notNull().default(50),
  accessories: text("accessories").notNull().default("[]"),
  home: text("home").notNull().default("garden"),
  lastCareAt: timestamp("last_care_at", { withTimezone: true }).notNull().defaultNow(),
  lastRewardAt: timestamp("last_reward_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const vaultItems = pgTable("vault_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  name: text("name").notNull(),
  category: text("category").notNull().default("document"),
  ciphertext: text("ciphertext").notNull(),
  iv: text("iv").notNull(),
  salt: text("salt").notNull(),
  hint: text("hint").notNull().default(""),
  sizeBytes: integer("size_bytes").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const pairings = pgTable("pairings", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  code: text("code").notNull(),
  deviceName: text("device_name").notNull(),
  platform: text("platform").notNull().default("android"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  claimedAt: timestamp("claimed_at", { withTimezone: true }),
});

export const transfers = pgTable("transfers", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  kind: text("kind").notNull().default("text"),
  content: text("content").notNull(),
  fromDevice: text("from_device").notNull().default("Windows"),
  toDevice: text("to_device").notNull().default("Android"),
  sizeBytes: integer("size_bytes").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const priceAlerts = pgTable("price_alerts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull(),
  assetKey: text("asset_key").notNull(),
  assetLabel: text("asset_label").notNull(),
  direction: text("direction").notNull().default("above"),
  target: integer("target").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const marketSnapshots = pgTable("market_snapshots", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetKey: text("asset_key").notNull(),
  label: text("label").notNull(),
  group: text("group").notNull().default("crypto"),
  priceRial: text("price_rial").notNull().default("0"),
  priceUsd: text("price_usd").notNull().default("0"),
  capturedAt: timestamp("captured_at", { withTimezone: true }).notNull().defaultNow(),
});
