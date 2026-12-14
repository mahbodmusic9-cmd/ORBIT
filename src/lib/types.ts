export type Locale = "en" | "fa";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  locale: Locale;
  storageUsedGb: number;
  storageTotalGb: number;
  joinedAt: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  tag: string;
  pinned: boolean;
  updatedAt: string;
};

export type FileKind =
  | "folder"
  | "doc"
  | "pdf"
  | "image"
  | "video"
  | "audio"
  | "archive"
  | "sheet"
  | "design"
  | "code";

export type FileItem = {
  id: string;
  name: string;
  kind: FileKind;
  folder: string;
  sizeMb: number;
  starred: boolean;
  updatedAt: string;
};

export type EventItem = {
  id: string;
  title: string;
  kind: "meeting" | "personal" | "focus" | "travel" | "finance";
  type: "event" | "task";
  startsAt: string;
  location: string | null;
  done: boolean;
};

export type Transaction = {
  id: string;
  title: string;
  category: string;
  amountCents: number;
  direction: "in" | "out";
  occurredAt: string;
};

export type DeviceItem = {
  id: string;
  name: string;
  platform: "windows" | "android";
  os: string;
  battery: number;
  storageUsedGb: number;
  storageTotalGb: number;
  status: "online" | "idle" | "offline";
  isCurrent: boolean;
  lastSyncAt: string;
};

export type NotificationItem = {
  id: string;
  title: string;
  body: string;
  kind: string;
  read: boolean;
  createdAt: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  kind: string;
  createdAt: string;
};

export type AiMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type CalendarSystem = "jalali" | "gregorian";
export type CurrencyUnit = "toman" | "rial";

export type WidgetKey =
  | "clock"
  | "calendar"
  | "weather"
  | "market"
  | "crypto"
  | "pet"
  | "tasks"
  | "storage"
  | "battery"
  | "notes";

export type Prefs = {
  locale: Locale;
  theme: "light" | "dark" | "system";
  accent: "blue" | "violet";
  notifications: boolean;
  sync: boolean;
  twoFactor: boolean;
  quietHours: boolean;
  weekStart: "mon" | "sun";
  calendarSystem: CalendarSystem;
  currency: CurrencyUnit;
  city: string;
  favorites: string[];
  widgets: WidgetKey[];
  petReminders: boolean;
};

export type Goal = {
  id: string;
  title: string;
  horizon: "week" | "month" | "year";
  target: number;
  progress: number;
  done: boolean;
};

export type Pet = {
  id: string;
  species: "dog" | "cat" | "bird";
  breed: string;
  name: string;
  hunger: number;
  happiness: number;
  energy: number;
  cleanliness: number;
  friendship: number;
  coins: number;
  accessories: string[];
  home: string;
  lastCareAt: string;
  lastRewardAt: string | null;
};

export type VaultMeta = {
  id: string;
  name: string;
  category: "document" | "photo" | "note" | "credential" | "other";
  hint: string;
  sizeBytes: number;
  createdAt: string;
};

export type Transfer = {
  id: string;
  kind: "text" | "link" | "file" | "clipboard";
  content: string;
  fromDevice: string;
  toDevice: string;
  sizeBytes: number;
  createdAt: string;
};

export type Pairing = {
  id: string;
  code: string;
  deviceName: string;
  platform: "windows" | "android";
  claimed: boolean;
  createdAt: string;
};

export type PriceAlert = {
  id: string;
  assetKey: string;
  assetLabel: string;
  direction: "above" | "below";
  target: number;
};

export type Weather = {
  tempC: number;
  condition: "clear" | "clouds" | "rain" | "snow";
  city: string;
  high: number;
  low: number;
  humidity: number;
  wind: number;
};

export type Workspace = {
  user: UserProfile;
  notes: Note[];
  files: FileItem[];
  events: EventItem[];
  transactions: Transaction[];
  devices: DeviceItem[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  messages: AiMessage[];
  prefs: Prefs;
  goals: Goal[];
  pet: Pet | null;
  vault: VaultMeta[];
  transfers: Transfer[];
  pairings: Pairing[];
  alerts: PriceAlert[];
};

export const DEMO_EMAIL = "sara@orbit.app";
export const DEMO_PASSWORD = "orbit1234";
