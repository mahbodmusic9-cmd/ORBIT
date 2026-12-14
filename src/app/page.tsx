import Link from "next/link";
import {
  AppWindow,
  ArrowRight,
  BadgeCheck,
  Bell,
  CalendarDays,
  Cloud,
  Command,
  Cpu,
  Download,
  Files,
  Fingerprint,
  FolderLock,
  Globe2,
  LayoutDashboard,
  LineChart,
  MessageSquareText,
  MonitorSmartphone,
  NotebookPen,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Watch,
  Wallet,
  Zap,
  Gauge,
  History,
  LockKeyhole,
  PawPrint,
  Sun,
  Target,
  Orbit,
  Grid,
  FileText,
  TrendingUp as TrendIcon,
} from "lucide-react";
import { OrbitLogo, OrbitMark } from "@/components/brand";

const androidScreens = [
  { label: "Splash", icon: Sparkles },
  { label: "Onboarding", icon: Star },
  { label: "Login & Register", icon: Fingerprint },
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Notes", icon: NotebookPen },
  { label: "File manager", icon: Files },
  { label: "Calendar", icon: CalendarDays },
  { label: "Finance", icon: Wallet },
  { label: "ORBIT AI", icon: MessageSquareText },
  { label: "Devices", icon: MonitorSmartphone },
  { label: "Notifications", icon: Bell },
  { label: "Settings", icon: Cpu },
  { label: "Profile", icon: BadgeCheck },
  { label: "Search", icon: Search },
  { label: "Market", icon: LineChart },
  { label: "Pets", icon: PawPrint },
  { label: "Radar", icon: Gauge },
  { label: "Vault", icon: LockKeyhole },
  { label: "Weather", icon: Sun },
  { label: "Timeline", icon: History },
  { label: "Connect", icon: MonitorSmartphone },
  { label: "Space", icon: Orbit },
  { label: "Life", icon: Target },
  { label: "More hub", icon: LayoutDashboard },
];

const desktopModules = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Notes", icon: NotebookPen },
  { label: "Files", icon: FolderLock },
  { label: "Calendar", icon: CalendarDays },
  { label: "Finance", icon: LineChart },
  { label: "ORBIT AI", icon: Sparkles },
  { label: "Devices", icon: MonitorSmartphone },
  { label: "Settings", icon: Cpu },
  { label: "Market", icon: LineChart },
  { label: "Pets", icon: PawPrint },
  { label: "Connect", icon: MonitorSmartphone },
  { label: "Radar", icon: Gauge },
  { label: "Vault", icon: LockKeyhole },
  { label: "Weather", icon: Sun },
  { label: "Timeline", icon: History },
  { label: "Life & goals", icon: Target },
  { label: "Space", icon: Orbit },
];

const palette = [
  { name: "Navy 900", hex: "#0A1531", className: "bg-navy-900", light: true },
  { name: "Navy 700", hex: "#1A2F63", className: "bg-navy-700", light: true },
  { name: "Orbit Blue", hex: "#3B6DF6", className: "bg-brand-500", light: true },
  { name: "Nebula Violet", hex: "#7B61FF", className: "bg-violet-500", light: true },
  { name: "Silver", hex: "#E7EBF3", className: "bg-line", light: false },
  { name: "Canvas", hex: "#F4F6FB", className: "bg-canvas", light: false },
  { name: "White", hex: "#FFFFFF", className: "bg-white", light: false },
];

function MiniDesktop() {
  return (
    <div className="w-full overflow-hidden rounded-[18px] border border-white/12 bg-[#F7F9FD] shadow-window">
      <div className="flex items-center gap-2 border-b border-line bg-white px-3.5 py-2.5">
        <span className="flex gap-1">
          <span className="size-2 rounded-full bg-[#E7EBF3]" />
          <span className="size-2 rounded-full bg-[#E7EBF3]" />
          <span className="size-2 rounded-full bg-[#E7EBF3]" />
        </span>
        <div className="mx-auto flex w-40 items-center gap-1.5 rounded-md bg-canvas px-2 py-1 text-[7px] text-faint">
          <Search size={7} /> Search ORBIT
        </div>
        <span className="size-4 rounded-full bg-gradient-to-br from-navy-800 to-brand-500" />
      </div>
      <div className="flex">
        <aside className="w-[86px] border-e border-line bg-white px-2.5 py-3">
          <div className="flex items-center gap-1.5">
            <OrbitMark size={11} />
            <span className="text-[7px] font-semibold tracking-[0.16em] text-navy-900">ORBIT</span>
          </div>
          <div className="mt-3 space-y-1">
            {["Dashboard", "Notes", "Files", "Calendar", "Finance", "ORBIT AI", "Devices"].map((item, i) => (
              <div
                key={item}
                className={`flex items-center gap-1.5 rounded-[5px] px-1.5 py-1 text-[6.5px] ${
                  i === 0 ? "bg-brand-50 font-medium text-brand-600" : "text-muted"
                }`}
              >
                <span className={`size-1.5 rounded-sm ${i === 0 ? "bg-brand-500" : "bg-line"}`} />
                {item}
              </div>
            ))}
          </div>
        </aside>
        <div className="flex-1 space-y-2 bg-[#F6F8FD] p-2.5">
          <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 p-2.5 text-white">
            <p className="text-[6px] text-white/60">MONDAY · 09:41</p>
            <p className="mt-0.5 text-[9px] font-semibold">Good morning, Sara.</p>
            <p className="mt-0.5 text-[6px] text-white/55">Your command center is synced.</p>
            <div className="absolute end-2 top-2 rounded-md bg-white/10 px-1.5 py-1 text-[6px] ring-1 ring-white/15">
              24° · Clear
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {["Tasks 3/5", "Storage 139 GB", "Spend $2,181"].map((label) => (
              <div key={label} className="rounded-md border border-line bg-white p-1.5">
                <p className="text-[6px] text-faint">{label.split(" ")[0]}</p>
                <p className="text-[7.5px] font-semibold text-ink">{label.split(" ").slice(1).join(" ")}</p>
                <div className="mt-1 h-1 rounded-full bg-canvas">
                  <div className="h-full w-2/3 rounded-full bg-brand-500" />
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[1.4fr_1fr] gap-2">
            <div className="rounded-md border border-line bg-white p-2">
              <p className="text-[6.5px] font-medium text-ink">Financial overview</p>
              <svg viewBox="0 0 100 32" className="mt-1 h-9 w-full">
                <path d="M0 26 C 14 24, 20 12, 32 15 S 54 24, 66 12 S 86 6, 100 10" fill="none" stroke="#3B6DF6" strokeWidth="1.6" />
                <path d="M0 26 C 14 24, 20 12, 32 15 S 54 24, 66 12 S 86 6, 100 10 L100 32 L0 32Z" fill="#3B6DF6" opacity="0.12" />
                <path d="M0 30 C 16 28, 28 22, 40 24 S 70 18, 100 20" fill="none" stroke="#7B61FF" strokeWidth="1.2" strokeDasharray="3 3" />
              </svg>
            </div>
            <div className="rounded-md border border-line bg-white p-2">
              <p className="text-[6.5px] font-medium text-ink">Devices</p>
              <div className="mt-1 space-y-1">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex items-center gap-1">
                    <span className="size-3 rounded-[3px] bg-brand-50" />
                    <span className="h-1 flex-1 rounded-full bg-canvas" />
                    <span className="size-1 rounded-full bg-mint-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniPhone() {
  return (
    <div className="w-[176px] overflow-hidden rounded-[26px] border border-white/15 bg-navy-950 p-1.5 shadow-window">
      <div className="overflow-hidden rounded-[21px] bg-[#F6F8FD]">
        <div className="relative bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-3 pb-5 pt-2 text-white">
          <div className="flex items-center justify-between text-[5.5px] text-white/70">
            <span>09:41</span>
            <span className="flex items-center gap-0.5">
              <span className="h-1 w-1 rounded-full bg-white/70" />
              <span className="h-1 w-1 rounded-full bg-white/70" />
              <span className="h-1 w-2.5 rounded-[1px] border border-white/60" />
            </span>
          </div>
          <div className="mt-2.5 flex items-start justify-between">
            <div>
              <p className="text-[5.5px] text-white/55">MON, 12 MAY</p>
              <p className="mt-0.5 text-[9.5px] font-semibold">Good morning, Sara</p>
              <p className="text-[5px] text-white/50">Your day, in orbit.</p>
            </div>
            <div className="grid size-5 place-items-center rounded-full bg-white/10 text-[6px] ring-1 ring-white/20">
              SA
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1 rounded-lg border border-white/12 bg-white/10 p-1.5">
            <Sparkles size={7} className="text-violet-300" />
            <div className="flex-1">
              <p className="text-[5px] font-medium">ORBIT AI</p>
              <p className="text-[4.5px] text-white/55">Plan tomorrow around your review</p>
            </div>
            <ArrowRight size={6} className="text-white/70" />
          </div>
        </div>
        <div className="-mt-3 space-y-1.5 px-2 pb-2">
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: "Storage", value: "139 GB", pct: "54%" },
              { label: "Expenses", value: "$2,181", pct: "76%" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-line bg-white p-1.5">
                <p className="text-[4.5px] text-faint">{stat.label}</p>
                <p className="text-[7px] font-semibold text-ink">{stat.value}</p>
                <div className="mt-1 h-[3px] rounded-full bg-canvas">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500" style={{ width: stat.pct }} />
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-line bg-white p-1.5">
            <div className="flex items-center justify-between">
              <p className="text-[5.5px] font-medium text-ink">Daily tasks</p>
              <p className="text-[4.5px] text-muted">3 / 5</p>
            </div>
            <div className="mt-1 space-y-1">
              {[true, false, false].map((done, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className={`grid size-2 place-items-center rounded-[2px] border ${done ? "border-brand-500 bg-brand-500" : "border-line"}`} />
                  <span className={`h-[3px] flex-1 rounded-full ${done ? "bg-line" : "bg-canvas"}`} />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-white p-1.5">
            <p className="text-[5.5px] font-medium text-ink">Upcoming</p>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="grid size-4 place-items-center rounded-[4px] bg-brand-50 text-[4px] font-semibold text-brand-600">10:30</span>
              <span className="h-[3px] flex-1 rounded-full bg-canvas" />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-around border-t border-line bg-white/90 px-2 py-1.5">
          {[LayoutDashboard, CalendarDays, Files, Wallet, Sparkles].map((Icon, i) => (
            <Icon key={i} size={8} className={i === 0 ? "text-brand-600" : "text-faint"} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F6F8FC]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 start-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand-100/60 blur-[120px]" />
        <div className="absolute -end-40 top-64 h-[420px] w-[420px] rounded-full bg-violet-100/70 blur-[110px]" />
        <div className="absolute inset-0 dot-grid opacity-[0.35]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <OrbitLogo size={26} tagline="Your Digital Command Center" />
          <nav className="hidden items-center gap-7 text-[12.5px] text-muted md:flex">
            <a href="#platforms" className="transition hover:text-ink">Platforms</a>
            <a href="#screens" className="transition hover:text-ink">Screens</a>
            <a href="#system" className="transition hover:text-ink">Design system</a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] text-muted sm:inline-flex">
              <Globe2 size={12} /> EN · FA
            </span>
            <Link
              href="/desktop"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 text-[12.5px] font-medium text-white transition hover:bg-navy-800"
            >
              <AppWindow size={14} /> Open workspace
            </Link>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <section className="grid items-center gap-12 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1.5 text-[11.5px] font-medium text-brand-600 shadow-soft">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-brand-500" />
              </span>
              ORBIT 3.0 · Windows &amp; Android
            </span>
            <h1 className="mt-5 text-[clamp(2.5rem,5.4vw,4.1rem)] font-semibold leading-[1.03] tracking-[-0.035em] text-navy-900">
              Your Digital
              <br />
              Command Center
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              One calm, beautiful workspace for your life, Iranian markets, crypto, virtual pets,
              devices, secure vault, weather, timeline and AI memory. Two dedicated interfaces —
              a spacious Windows desk and a touch-first Android app — sharing one identity and one
              live database.
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-muted" dir="rtl">
              اوربیت، مرکز فرمان دیجیتال شما — تقویم شمسی، بازار ایران، رمزارز، حیوانات مجازی و رادار واقعی دستگاه.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link
                href="/desktop"
                className="group relative overflow-hidden rounded-2xl border border-line bg-white p-4 text-start shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-float"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-navy-900 text-white">
                    <MonitorSmartphone size={18} />
                  </span>
                  <PillIcon />
                </div>
                <p className="mt-3 text-[14px] font-semibold text-ink">ORBIT for Windows</p>
                <p className="mt-0.5 text-[11.5px] text-muted">Windows 10 / 11 · x64 · 84 MB</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-600">
                  <Download size={13} /> Open .exe experience
                  <ArrowRight size={13} className="transition group-hover:translate-x-0.5 rtl:rotate-180" />
                </span>
              </Link>
              <Link
                href="/android"
                className="group relative overflow-hidden rounded-2xl border border-line bg-white p-4 text-start shadow-card transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-float"
              >
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white">
                    <Smartphone size={18} />
                  </span>
                  <PillIcon />
                </div>
                <p className="mt-3 text-[14px] font-semibold text-ink">ORBIT for Android</p>
                <p className="mt-0.5 text-[11.5px] text-muted">Android 10+ · arm64 · 46 MB</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-600">
                  <Download size={13} /> Open .apk experience
                  <ArrowRight size={13} className="transition group-hover:translate-x-0.5 rtl:rotate-180" />
                </span>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-muted">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-mint-500" /> End-to-end sync</span>
              <span className="inline-flex items-center gap-1.5"><Command size={13} className="text-brand-500" /> Keyboard-first on Windows</span>
              <span className="inline-flex items-center gap-1.5"><Globe2 size={13} className="text-violet-500" /> English · فارسی</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:120ms]">
            <div className="absolute inset-x-8 top-4 -z-10 h-64 rounded-[40px] bg-gradient-to-br from-brand-200/50 to-violet-200/40 blur-2xl" />
            <div className="animate-float-slow">
              <MiniDesktop />
            </div>
            <div className="absolute -bottom-14 end-0 hidden animate-float sm:block">
              <MiniPhone />
            </div>
            <div className="absolute -start-3 bottom-8 hidden rounded-xl border border-white/70 bg-white/85 px-3 py-2 shadow-float backdrop-blur lg:block">
              <p className="text-[9px] uppercase tracking-[0.14em] text-faint">Synced</p>
              <p className="mt-0.5 text-[12px] font-semibold text-ink">3 devices · 1.4 GB</p>
            </div>
          </div>
        </section>

        <section id="platforms" className="scroll-mt-24 py-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">Two dedicated apps</p>
              <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-navy-900">
                Built for the desk. Refined for the pocket.
              </h2>
            </div>
            <p className="max-w-sm text-[12.5px] leading-relaxed text-muted">
              Same brand, same components, same data — two interface systems engineered for
              mouse-and-keyboard precision and touch-first clarity.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                title: "Windows desktop",
                subtitle: "Command center at full width",
                icon: AppWindow,
                points: [
                  "Persistent left navigation & global search",
                  "Window chrome with keyboard shortcuts",
                  "Financial analytics and wide dashboards",
                  "Right rail for devices, cloud and activity",
                ],
                href: "/desktop",
                cta: "Launch Windows interface",
                tint: "from-navy-900 to-navy-700",
              },
              {
                title: "Android mobile",
                subtitle: "Your day in one hand",
                icon: Smartphone,
                points: [
                  "Splash, onboarding and authentication flow",
                  "Bottom navigation with thumb reach",
                  "Compact widgets for tasks, money and AI",
                  "Fully localized RTL Persian layout",
                ],
                href: "/android",
                cta: "Launch Android interface",
                tint: "from-brand-500 to-violet-500",
              },
            ].map((platform) => (
              <div key={platform.title} className="card overflow-hidden p-0">
                <div className={`flex items-center justify-between bg-gradient-to-br ${platform.tint} px-6 py-5 text-white`}>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">{platform.subtitle}</p>
                    <p className="mt-1.5 text-lg font-semibold">{platform.title}</p>
                  </div>
                  <platform.icon size={26} className="text-white/85" />
                </div>
                <div className="p-6">
                  <ul className="space-y-2.5">
                    {platform.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[12.5px] text-ink-soft">
                        <Zap size={13} className="mt-0.5 shrink-0 text-brand-500" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={platform.href}
                    className="mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas text-[12.5px] font-medium text-ink transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600"
                  >
                    {platform.cta} <ArrowRight size={13} className="rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="ecosystem" className="scroll-mt-24 py-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">The ORBIT ecosystem</p>
              <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-navy-900">
                Twelve working modules, one identity.
              </h2>
            </div>
            <p className="max-w-sm text-[12.5px] leading-relaxed text-muted">
              Every module is backed by the live database. Market and weather read real providers and
              always show their source and timestamp — nothing is fabricated.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "ORBIT Life", fa: "اوربیت لایف", body: "Goals, daily/weekly/monthly planners, reminders and Iranian occasions.", icon: Target },
              { title: "ORBIT Market", fa: "بازار", body: "USD, EUR, GBP, TRY, 18k gold, silver and 8 cryptocurrencies in Toman & Rial.", icon: TrendIcon },
              { title: "ORBIT Pets", fa: "حیوانات", body: "Dogs, cats and birds with care, stats, friendship, accessories and a mini-game.", icon: PawPrint },
              { title: "ORBIT Connect", fa: "اتصال", body: "Secure pairing codes, clipboard and text transfers between your own devices.", icon: MonitorSmartphone },
              { title: "ORBIT Radar", fa: "رادار", body: "Real host CPU, memory, disk and network metrics plus your device's Web API data.", icon: Gauge },
              { title: "ORBIT Vault", fa: "گنجینه", body: "AES-256-GCM encrypted items with a password that is never stored.", icon: LockKeyhole },
              { title: "ORBIT Weather", fa: "آب‌وهوا", body: "Live Tehran-timezone forecasts for 12 Iranian cities from Open-Meteo.", icon: Sun },
              { title: "ORBIT Timeline", fa: "تایم‌لاین", body: "Your transparent, filterable history across every module you use.", icon: History },
              { title: "ORBIT AI Memory", fa: "هوش مصنوعی", body: "Workspace assistant over notes, files, tasks, finance, pets and market data.", icon: Sparkles },
              { title: "ORBIT Space", fa: "فضا", body: "Optional planetary navigation layer that keeps the core app lightweight.", icon: Orbit },
              { title: "ORBIT Widgets", fa: "ویجت‌ها", body: "Toggle and reorder dashboard widgets: clock, calendar, market, pet and more.", icon: Grid },
              { title: "Persian first", fa: "فارسی‌محور", body: "Jalali calendar, Iranian holidays, Tehran time, Persian numerals, Toman & Rial.", icon: Globe2 },
            ].map((module) => (
              <div key={module.title} className="card flex items-start gap-3 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <module.icon size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-ink">{module.title}</p>
                  <p className="mt-0.5 text-[9.5px] text-faint" dir="rtl">{module.fa}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{module.body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-50/70 p-4 text-[11.5px] leading-relaxed text-amber-700">
            <p className="font-semibold">Data integrity</p>
            <p className="mt-1">
              Market quotes come from TGJU (Iranian gold & free-market USD), Frankfurter/ECB (FX) and
              CoinGecko (crypto); weather from Open-Meteo. If a provider is unreachable the UI shows
              “unavailable” instead of inventing a number. Radar only reports values measured on the
              running host and what your browser exposes.
            </p>
          </div>
        </section>

        <section id="screens" className="scroll-mt-24 py-12">
          <div className="card overflow-hidden">
            <div className="grid gap-8 p-7 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">Android · 25 screens</p>
                <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-navy-900">Complete mobile journey</h2>
                <p className="mt-1 text-[12px] text-muted">Splash through settings — every state designed.</p>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  {androidScreens.map((screen) => (
                    <div key={screen.label} className="flex items-center gap-2 rounded-xl border border-line bg-canvas/60 px-2.5 py-2">
                      <screen.icon size={13} className="text-brand-600" />
                      <span className="truncate text-[11.5px] text-ink-soft">{screen.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:border-s lg:border-line lg:ps-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-violet-600">Windows · 17 modules</p>
                <h2 className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-navy-900">Desktop workspace</h2>
                <p className="mt-1 text-[12px] text-muted">Plus global search, notifications and profile.</p>
                <div className="mt-5 space-y-2">
                  {desktopModules.map((module) => (
                    <div key={module.label} className="flex items-center justify-between rounded-xl border border-line bg-white px-3 py-2">
                      <span className="flex items-center gap-2 text-[12px] text-ink-soft">
                        <module.icon size={13} className="text-navy-700" /> {module.label}
                      </span>
                      <BadgeCheck size={13} className="text-mint-500" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="system" className="scroll-mt-24 py-12">
          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">Visual identity</p>
            <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em] text-navy-900">
              The ORBIT design system
            </h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-white to-brand-50 ring-1 ring-line">
                  <OrbitMark size={34} />
                </span>
                <div>
                  <p className="text-[15px] font-semibold tracking-[0.22em] text-navy-900">ORBIT</p>
                  <p className="text-[11px] text-muted">Planet &amp; orbital ring</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-4 gap-2">
                <span className="grid aspect-square place-items-center rounded-xl bg-navy-900"><OrbitMark size={18} variant="white" /></span>
                <span className="grid aspect-square place-items-center rounded-xl bg-white ring-1 ring-line"><OrbitMark size={18} /></span>
                <span className="grid aspect-square place-items-center rounded-xl bg-brand-500"><OrbitMark size={18} variant="white" /></span>
                <span className="grid aspect-square place-items-center rounded-xl bg-violet-50 ring-1 ring-violet-100"><OrbitMark size={18} variant="navy" /></span>
              </div>
              <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
                Minimal, geometric, premium. Clear space equals the planet radius; the ring
                always tilts −24°.
              </p>
            </div>

            <div className="card p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Color</p>
              <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-4">
                {palette.map((color) => (
                  <div key={color.name}>
                    <div className={`h-12 rounded-lg border border-black/5 ${color.className}`} />
                    <p className="mt-1.5 truncate text-[9.5px] font-medium text-ink-soft">{color.name}</p>
                    <p className="text-[9px] text-faint">{color.hex}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
                White and silver surfaces, navy for focus, blue for momentum, violet for
                intelligence. Accents never exceed two per view.
              </p>
            </div>

            <div className="card p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Typography</p>
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-line bg-canvas/60 p-3">
                  <p className="text-[9px] uppercase tracking-[0.16em] text-faint">Inter · Latin</p>
                  <p className="mt-1 text-[22px] font-semibold leading-tight tracking-[-0.03em] text-navy-900">Aa Bb Cc 0123</p>
                  <p className="text-[11px] text-muted">Calm hierarchy, generous rhythm.</p>
                </div>
                <div dir="rtl" className="rounded-xl border border-line bg-canvas/60 p-3">
                  <p className="text-[9px] uppercase tracking-[0.16em] text-faint">Vazirmatn · فارسی</p>
                  <p className="mt-1 font-fa text-[21px] font-semibold leading-tight text-navy-900">الف ب پ ۰۱۲۳</p>
                  <p className="font-fa text-[11px] text-muted">تایپوگرافی خوانا و راست‌به‌چپ.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-16 pt-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-7 py-10 text-white ring-1 ring-white/10">
            <div className="pointer-events-none absolute -end-16 -top-24 size-72 rounded-full bg-brand-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -start-10 size-64 rounded-full bg-violet-500/25 blur-3xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-[11px] uppercase tracking-[0.22em] text-white/50">Ready to orbit</p>
                <h2 className="mt-2 text-[clamp(1.5rem,3vw,2.1rem)] font-semibold tracking-[-0.03em]">
                  Choose your command center.
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/65">
                  Both interfaces run on the same live workspace data, with full Persian and
                  English support. No setup required.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/desktop" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-[13px] font-semibold text-navy-900 transition hover:bg-white/90">
                  <AppWindow size={15} /> Windows desktop
                </Link>
                <Link href="/android" className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-white/15">
                  <Smartphone size={15} /> Android app
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-line bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <div className="flex items-center gap-2 text-[11.5px] text-muted">
            <OrbitMark size={18} />
            <span>ORBIT 3.0 · Your Digital Command Center</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-faint">
            <span className="inline-flex items-center gap-1.5"><Cloud size={12} /> ORBIT Cloud</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={12} /> Private by design</span>
            <span className="inline-flex items-center gap-1.5"><Watch size={12} /> Windows · Android</span>
            <Link href="/docs" className="inline-flex items-center gap-1.5 transition hover:text-ink"><FileText size={12} /> Documentation</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PillIcon() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-mint-500/20 bg-mint-50 px-2 py-0.5 text-[10px] font-medium text-mint-500">
      <span className="size-1.5 rounded-full bg-mint-500" /> Live
    </span>
  );
}
