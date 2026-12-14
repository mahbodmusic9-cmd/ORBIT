# ORBIT — Your Digital Command Center

Two dedicated interface systems over one live database:

| Interface | Route | Optimised for |
| --- | --- | --- |
| ORBIT for Windows | `/desktop` | mouse + keyboard, wide dashboard, ⌘K search |
| ORBIT for Android | `/android` | touch, 5-tab bottom navigation, phone frame on desktop |
| Platform launcher | `/` | brand, ecosystem overview, install entry points |
| Documentation | `/docs` | schema, API, security, build instructions |

## Highlights
- **Persian-first localization**: Jalali calendar, Iranian public holidays and occasions, Asia/Tehran clock, Persian numerals, Toman/Rial display, full RTL with Vazirmatn. English LTR is one toggle away.
- **ORBIT Market**: live TGJU (USD free market, 18k gold, silver), Frankfurter/ECB FX and CoinGecko crypto, with source labels, timestamps, favorites, converter and price alerts. Unavailable providers render “unavailable” — prices are never fabricated.
- **ORBIT Pets**: adopt a dog/cat/bird breed, name it, feed, water, play, pet, clean, rest; hunger/joy/energy/cleanliness, friendship, coins, accessories, homes, daily reward and a mini-game.
- **ORBIT Connect**: 6-digit pairing codes and clipboard/text/link transfers scoped to your account.
- **ORBIT Radar**: real host metrics (`node:os`, `statfs`) plus browser Web API device data (screen, cores, memory, battery, storage estimate). No simulated specs.
- **ORBIT Vault**: AES-256-GCM with scrypt-derived per-item keys; passwords and plaintext are never stored.
- **ORBIT Weather**: Open-Meteo current/hourly/7-day for 12 Iranian cities in Asia/Tehran.
- **ORBIT Timeline**: transparent, filterable personal history from your own rows.
- **ORBIT Life**: goals, daily/weekly/monthly planners, Iranian occasions.
- **ORBIT AI Memory**: rule-based assistant over your notes, files, tasks, finance, pets, devices and vault metadata. No external LLM is implied unless a key is configured.
- **Widgets & preferences**: toggle/reorder dashboard widgets, theme, accent, calendar system, currency, city, reminders.

## Stack
Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · PostgreSQL · Drizzle ORM.

## Run
```bash
# .env must contain DATABASE_URL
npm install
npx drizzle-kit push
npm run dev        # http://localhost:3000
npm run build && npm run start
```

Demo account: `sara@orbit.app` / `orbit1234` (also one-click on the Android sign-in screen).

## Install on Android & Windows
The app ships a web manifest and icon, so Chrome/Edge can install it as a standalone app on both
platforms (no browser chrome). Native `.apk` / `.exe` artifacts would require the Android SDK and a
Windows packaging/signing toolchain, which are not available in this environment; `/docs` documents
that path explicitly instead of claiming binary deliverables that were not produced.

## Data sources
TGJU · Frankfurter (ECB) · CoinGecko · Open-Meteo. All network access happens server-side in
`src/lib/live.ts` with short-lived caches, and every payload includes `sources`, `fetchedAt` and
`errors`.
