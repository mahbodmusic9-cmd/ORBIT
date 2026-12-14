import {
  CalendarDays,
  Files,
  Gauge,
  History,
  LayoutDashboard,
  LockKeyhole,
  MonitorSmartphone,
  NotebookPen,
  Orbit,
  PawPrint,
  Settings,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { DictKey } from "@/lib/i18n";

export type DeskView =
  | "dashboard"
  | "life"
  | "notes"
  | "files"
  | "calendar"
  | "finance"
  | "market"
  | "pets"
  | "connect"
  | "radar"
  | "vault"
  | "weather"
  | "timeline"
  | "space"
  | "assistant"
  | "devices"
  | "settings";

export type DeskNavItem = {
  key: DeskView;
  label: DictKey;
  icon: LucideIcon;
  group: "workspace" | "system" | "universe";
};

export const DESK_NAV: DeskNavItem[] = [
  { key: "dashboard", label: "navDashboard", icon: LayoutDashboard, group: "workspace" },
  { key: "life", label: "navLife", icon: Target, group: "workspace" },
  { key: "notes", label: "navNotes", icon: NotebookPen, group: "workspace" },
  { key: "files", label: "navFiles", icon: Files, group: "workspace" },
  { key: "calendar", label: "navCalendar", icon: CalendarDays, group: "workspace" },
  { key: "finance", label: "navFinance", icon: Wallet, group: "workspace" },
  { key: "market", label: "navMarket", icon: TrendingUp, group: "workspace" },
  { key: "pets", label: "navPets", icon: PawPrint, group: "workspace" },
  { key: "assistant", label: "navAssistant", icon: Sparkles, group: "system" },
  { key: "connect", label: "navConnect", icon: MonitorSmartphone, group: "system" },
  { key: "radar", label: "navRadar", icon: Gauge, group: "system" },
  { key: "vault", label: "navVault", icon: LockKeyhole, group: "system" },
  { key: "weather", label: "navWeather", icon: Sun, group: "system" },
  { key: "timeline", label: "navTimeline", icon: History, group: "system" },
  { key: "space", label: "navSpace", icon: Orbit, group: "universe" },
  { key: "devices", label: "navDevices", icon: MonitorSmartphone, group: "system" },
  { key: "settings", label: "navSettings", icon: Settings, group: "system" },
];
