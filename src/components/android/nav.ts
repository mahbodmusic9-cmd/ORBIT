import {
  CalendarDays,
  Files,
  LayoutDashboard,
  LayoutGrid,
  MonitorSmartphone,
  PawPrint,
  Search,
  Sparkles,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { DictKey } from "@/lib/i18n";

export type AndroidScreen =
  | "dashboard"
  | "more"
  | "life"
  | "market"
  | "pets"
  | "weather"
  | "radar"
  | "vault"
  | "timeline"
  | "connect"
  | "space"
  | "notes"
  | "files"
  | "calendar"
  | "finance"
  | "assistant"
  | "devices"
  | "notifications"
  | "settings"
  | "profile"
  | "search";

/** Android tab bar: Home · Search · Devices · Pets · More (per ORBIT mobile spec). */
export const BOTTOM_NAV: Array<{ key: AndroidScreen; label: DictKey; icon: LucideIcon }> = [
  { key: "dashboard", label: "navHome", icon: LayoutDashboard },
  { key: "search", label: "navSearch", icon: Search },
  { key: "devices", label: "navDevices", icon: MonitorSmartphone },
  { key: "pets", label: "navPets", icon: PawPrint },
  { key: "more", label: "navMore", icon: LayoutGrid },
];

export const MORE_TILES: Array<{ key: AndroidScreen; label: DictKey; icon: LucideIcon; tint: string }> = [
  { key: "life", label: "navLife", icon: CalendarDays, tint: "bg-brand-50 text-brand-600" },
  { key: "notes", label: "navNotes", icon: Files, tint: "bg-violet-50 text-violet-600" },
  { key: "files", label: "navFiles", icon: Files, tint: "bg-canvas text-ink-soft" },
  { key: "calendar", label: "navCalendar", icon: CalendarDays, tint: "bg-mint-50 text-mint-500" },
  { key: "finance", label: "navFinance", icon: Wallet, tint: "bg-rose-50 text-rose-500" },
  { key: "market", label: "navMarket", icon: Sparkles, tint: "bg-brand-50 text-brand-600" },
  { key: "weather", label: "navWeather", icon: Sparkles, tint: "bg-amber-50 text-amber-500" },
  { key: "radar", label: "navRadar", icon: MonitorSmartphone, tint: "bg-canvas text-ink-soft" },
  { key: "vault", label: "navVault", icon: Sparkles, tint: "bg-navy-800/5 text-navy-800" },
  { key: "timeline", label: "navTimeline", icon: CalendarDays, tint: "bg-violet-50 text-violet-600" },
  { key: "connect", label: "navConnect", icon: MonitorSmartphone, tint: "bg-mint-50 text-mint-500" },
  { key: "space", label: "navSpace", icon: Sparkles, tint: "bg-brand-50 text-brand-600" },
  { key: "assistant", label: "navAssistant", icon: Sparkles, tint: "bg-violet-50 text-violet-600" },
  { key: "notifications", label: "navNotifications", icon: Sparkles, tint: "bg-amber-50 text-amber-500" },
  { key: "profile", label: "navProfile", icon: Sparkles, tint: "bg-canvas text-ink-soft" },
  { key: "settings", label: "navSettings", icon: Sparkles, tint: "bg-canvas text-ink-soft" },
];
