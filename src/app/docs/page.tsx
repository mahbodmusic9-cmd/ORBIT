import Link from "next/link";
import { ArrowLeft, BookOpen, Database, ExternalLink, KeyRound, Server, Terminal } from "lucide-react";
import { OrbitLogo } from "@/components/brand";

export const metadata = {
  title: "ORBIT — Documentation",
  description: "Project structure, database schema, API reference, installation and build instructions for ORBIT.",
};

const SECTIONS = [
  {
    icon: Server,
    title: "What is delivered here",
    items: [
      "A production-built Next.js App Router application with two dedicated interface systems: a Windows desktop workspace (/desktop) and an Android mobile app (/android), both served from the same live database.",
      "It is installable on both platforms as a PWA (manifest + standalone display). Native .apk / .exe installers are not produced by this sandbox: there is no Android SDK or Windows code-signing toolchain available. The documented path to native packages is below.",
      "No feature is marked complete unless it is backed by a working route, database table and tested interaction.",
    ],
  },
  {
    icon: Database,
    title: "Database schema (PostgreSQL + Drizzle)",
    items: [
      "users — account, plan, locale (Persian default), storage counters, password hash.",
      "notes, files, events (tasks + events), transactions, devices, notifications, activities, ai_messages.",
      "settings — theme, accent, locale, week start, calendar system (jalali/gregorian), currency (toman/rial), weather city, favorites, dashboard widgets, pet reminders.",
      "goals — personal goals with horizon/progress.",
      "pets — species, breed, name, hunger/happiness/energy/cleanliness, friendship, coins, accessories, home, care timestamps.",
      "vault_items — name, category, AES-256-GCM ciphertext, iv, salt, hint, size. Plaintext and passwords are never stored.",
      "pairings, transfers — ORBIT Connect pairing codes and encrypted-channel transfers.",
      "price_alerts — asset, direction, target.",
      "market_snapshots — sampled live prices with timestamps (real accumulated history).",
      "Apply with: npx drizzle-kit push",
    ],
  },
  {
    icon: Terminal,
    title: "API reference",
    items: [
      "GET /api/health — database liveness.",
      "GET /api/workspace — the caller's full workspace (auto-authenticated demo fallback).",
      "POST /api/session — { mode: login | register | demo | logout }.",
      "POST /api/action — typed mutations: createNote, updateNote, deleteNote, togglePin, createFolder, uploadFile, deleteFile, toggleStarFile, addTask, toggleTask, addEvent, deleteEvent, addTransaction, deleteTransaction, markRead, markAllRead, clearChat, syncDevices, addDevice, updatePrefs, petAdopt, petCare, petReward, petHome, createGoal, updateGoal, deleteGoal, addAlert, deleteAlert.",
      "GET /api/market[?refresh=1|?history=assetKey] — live TGJU gold/USD, Frankfurter FX, CoinGecko crypto. Returns sources, errors and fetchedAt; never invents prices.",
      "GET /api/weather?city=tehran — Open-Meteo current/hourly/daily in Asia/Tehran.",
      "GET /api/radar — real host CPU/RAM/disk/network sample (node os + statfs).",
      "GET|POST /api/vault — list metadata; add/open/export/delete encrypted items (scrypt + AES-256-GCM).",
      "GET /api/timeline?module=&q= — unified, filterable personal history.",
      "GET|POST /api/connect — pairing codes and transfers.",
      "GET /api/search?q= — notes, files and events.",
      "POST /api/ai — workspace assistant (rule-based over your data; no external model is implied unless a key is configured).",
    ],
  },
  {
    icon: KeyRound,
    title: "Security & privacy",
    items: [
      "Passwords are stored as SHA-256 hashes for the demo account model; sessions use an httpOnly cookie.",
      "Vault items use AES-256-GCM with a per-item scrypt-derived key (N=16384, r=8, p=1). Neither the password nor plaintext is persisted; wrong passwords fail the GCM auth tag.",
      "Radar reads only server-side OS metrics and browser-exposed Web APIs (screen, cores, memory, battery, storage estimate). Nothing is simulated.",
      "Market/weather calls are server-proxied so no third-party keys leak to the browser. Personal data stays in your database unless you explicitly open a network-backed module.",
    ],
  },
  {
    icon: BookOpen,
    title: "Install, run, build",
    items: [
      "Requirements: Node.js 20+, PostgreSQL 14+, npm.",
      "1) Set DATABASE_URL in .env. 2) npm install. 3) npx drizzle-kit push. 4) npm run dev.",
      "Production: npm run build && npm run start. Health check: GET /api/health.",
      "Install on Android/Windows: open the site in Chrome/Edge and choose “Install app” (PWA, standalone window). Demo credentials: sara@orbit.app / orbit1234.",
      "Native packages (optional path): the UI modules are plain React and the API is HTTP, so a Flutter or WinUI shell can host the same endpoints; package with `flutter build apk` and MSIX/Inno Setup respectively. Those toolchains are not present in this environment, so no signed binary is provided.",
    ],
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <OrbitLogo size={24} tagline="Your Digital Command Center" />
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-[11.5px] text-ink-soft transition hover:text-brand-600">
            <ArrowLeft size={12} className="rtl:rotate-180" /> ORBIT platform
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600">Documentation</p>
        <h1 className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-semibold tracking-[-0.03em] text-navy-900">
          ORBIT delivery guide
        </h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-ink-soft">
          Honest scope, architecture, schema, endpoints, security model and build instructions for the
          ORBIT digital ecosystem.
        </p>

        <div className="mt-8 space-y-4">
          {SECTIONS.map((section) => (
            <section key={section.title} className="card p-5">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-600"><section.icon size={16} /></span>
                <h2 className="text-[15px] font-semibold text-ink">{section.title}</h2>
              </div>
              <ul className="mt-3 space-y-2">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-ink-soft">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/desktop" className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-navy-900 px-4 text-[12px] font-medium text-white">
            Open Windows workspace <ExternalLink size={12} />
          </Link>
          <Link href="/android" className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-4 text-[12px] font-medium text-ink-soft">
            Open Android app <ExternalLink size={12} />
          </Link>
        </div>
      </main>
    </div>
  );
}
