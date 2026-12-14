"use client";

import { useMemo, useState } from "react";
import {
  Apple,
  Award,
  Bone,
  CalendarDays,
  Check,
  Coins,
  Crown,
  Droplets,
  Flag,
  Gamepad2,
  Gift,
  Heart,
  Home,
  Loader2,
  Moon,
  PawPrint,
  Plus,
  ShowerHead,
  Sparkles,
  Star,
  Target,
  Trash2,
  TrendingUp,
  Utensils,
} from "lucide-react";
import { useOrbit } from "@/components/orbit-provider";
import { Button, Card, Field, Pill, Progress, SectionTitle, cn, inputClass } from "@/components/ui";
import { formatJalali, JALALI_WEEKDAYS_FA, toJalaali } from "@/lib/jalali";
import { upcomingOccasions } from "@/lib/iran";
import { formatDate, formatTime, localizeDigits } from "@/lib/i18n";

type Species = "dog" | "cat" | "bird";

const BREEDS: Record<Species, Array<{ name: string; fa: string; emoji: string }>> = {
  dog: [
    { name: "Golden Retriever", fa: "گلدن رتریور", emoji: "🦮" },
    { name: "German Shepherd", fa: "ژرمن شپرد", emoji: "🐕‍🦺" },
    { name: "Labrador", fa: "لابرادور", emoji: "🐕" },
    { name: "Husky", fa: "هاسکی", emoji: "🐺" },
    { name: "Poodle", fa: "پودل", emoji: "🐩" },
    { name: "Pomeranian", fa: "پامرانین", emoji: "🐶" },
    { name: "Shih Tzu", fa: "شی‌تزو", emoji: "🐶" },
    { name: "Beagle", fa: "بیگل", emoji: "🐕" },
    { name: "Rottweiler", fa: "روت‌وایلر", emoji: "🐕‍🦺" },
  ],
  cat: [
    { name: "Persian", fa: "پرشین", emoji: "😺" },
    { name: "British Shorthair", fa: "بریتیش شورت‌هیر", emoji: "🐈" },
    { name: "Maine Coon", fa: "مین‌کون", emoji: "🐈‍⬛" },
    { name: "Siamese", fa: "سیامی", emoji: "😼" },
    { name: "Bengal", fa: "بنگال", emoji: "🐯" },
    { name: "Scottish Fold", fa: "اسکاتیش فولد", emoji: "🐱" },
    { name: "Ragdoll", fa: "راگدال", emoji: "😽" },
  ],
  bird: [
    { name: "Budgerigar", fa: "عروس هلندی", emoji: "🦜" },
    { name: "Cockatiel", fa: "کاکادو", emoji: "🦜" },
    { name: "Lovebird", fa: "طوطی عاشق", emoji: "🐦" },
    { name: "Canary", fa: "قناری", emoji: "🐤" },
    { name: "African Grey", fa: "طوطی آفریقایی", emoji: "🦜" },
  ],
};

const HOMES = [
  { key: "garden", fa: "باغچه", en: "Garden", emoji: "🏡", minFriendship: 0 },
  { key: "cozy", fa: "اتاق دنج", en: "Cozy room", emoji: "🛋️", minFriendship: 4 },
  { key: "space", fa: "کپسول فضایی", en: "Space pod", emoji: "🚀", minFriendship: 8 },
];

const ACCESSORIES = [
  { key: "bandana", fa: "شال گردن", en: "Bandana", emoji: "🧣", level: 2 },
  { key: "ball", fa: "توپ بازی", en: "Play ball", emoji: "🎾", level: 4 },
  { key: "hat", fa: "کلاه", en: "Hat", emoji: "🎩", level: 6 },
  { key: "crown", fa: "تاج", en: "Crown", emoji: "👑", level: 10 },
];

function statColor(value: number) {
  if (value >= 70) return "mint" as const;
  if (value >= 40) return "amber" as const;
  return "rose" as const;
}

export function PetsView() {
  const { workspace, t, locale, run, pending, notify } = useOrbit();
  const pet = workspace.pet;
  const [reaction, setReaction] = useState<string | null>(null);
  const [adopting, setAdopting] = useState(false);
  const [form, setForm] = useState({ species: "dog" as Species, breed: "Golden Retriever", name: "" });
  const [game, setGame] = useState<{ active: boolean; score: number; target: number; position: [number, number] } | null>(null);

  const speciesBreeds = BREEDS[form.species];
  const petBreed = pet ? Object.values(BREEDS).flat().find((breed) => breed.name === pet.breed) : undefined;

  const care = async (action: string, label: string) => {
    setReaction(label);
    setTimeout(() => setReaction(null), 1600);
    await run("petCare", { care: action });
  };

  const rewardAvailable = pet
    ? !pet.lastRewardAt || Date.now() - new Date(pet.lastRewardAt).getTime() > 12 * 3600_000
    : false;

  const startGame = () => {
    setGame({ active: true, score: 0, target: 5, position: [45, 40] });
  };

  const hitGame = async () => {
    if (!game) return;
    const next = game.score + 1;
    if (next >= game.target) {
      setGame(null);
      notify(locale === "fa" ? "برنده شدی! +۶ سکه" : "You won! +6 coins");
      await run("petCare", { care: "play" });
    } else {
      setGame({ ...game, score: next, position: [Math.random() * 70 + 8, Math.random() * 55 + 12] });
    }
  };

  if (!pet || adopting) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <PawPrint size={18} className="text-brand-600" /> {locale === "fa" ? "دنیای حیوانات اوربیت" : "ORBIT Pets"}
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {locale === "fa" ? "یک همراه انتخاب کنید و از او نگهداری کنید" : "Choose a companion and take care of it"}
          </p>
        </div>

        <Card className="p-4">
          <div className="flex gap-1.5">
            {(["dog", "cat", "bird"] as const).map((species) => (
              <button
                key={species}
                onClick={() => setForm({ ...form, species, breed: BREEDS[species][0].name })}
                className={cn("flex-1 rounded-xl border px-2 py-2 text-[11px] font-medium", form.species === species ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-muted")}
              >
                {species === "dog" ? (locale === "fa" ? "سگ" : "Dog") : species === "cat" ? (locale === "fa" ? "گربه" : "Cat") : locale === "fa" ? "پرنده" : "Bird"}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {speciesBreeds.map((breed) => (
              <button
                key={breed.name}
                onClick={() => setForm({ ...form, breed: breed.name })}
                className={cn("flex items-center gap-1.5 rounded-xl border p-2 text-start", form.breed === breed.name ? "border-brand-300 bg-brand-50/60" : "border-line bg-white")}
              >
                <span className="text-[18px]">{breed.emoji}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[10px] font-medium text-ink">{locale === "fa" ? breed.fa : breed.name}</span>
                  <span className="block truncate text-[8.5px] text-faint">{breed.name}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_140px]">
            <Field label={locale === "fa" ? "نام حیوان" : "Pet name"}>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} placeholder={locale === "fa" ? "مثلاً نووا" : "e.g. Nova"} />
            </Field>
            <div className="flex items-end">
              <Button
                className="w-full"
                disabled={pending}
                onClick={async () => {
                  await run("petAdopt", form);
                  setAdopting(false);
                }}
              >
                <Heart size={13} /> {locale === "fa" ? "پذیرش" : "Adopt"}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const level = Math.floor(pet.friendship / 2) + 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
            <PawPrint size={18} className="text-brand-600" /> {locale === "fa" ? "دنیای حیوانات اورbit" : "ORBIT Pets"}
          </h2>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {locale === "fa" ? "وضعیت زنده همراه شما بر اساس آخرین مراقبت" : "Live companion state from your latest care actions"}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Pill tone="amber"><Coins size={10} /> {localizeDigits(pet.coins, locale)}</Pill>
          <Button variant="secondary" size="sm" onClick={() => setAdopting(true)}>
            <Sparkles size={12} /> {locale === "fa" ? "تغییر همراه" : "Change pet"}
          </Button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-violet-600 p-5 text-white">
            <div className="pointer-events-none absolute inset-0 opacity-30">
              <div className="absolute -end-10 -top-10 size-44 rounded-full bg-white/30 blur-2xl" />
              <div className="absolute bottom-0 start-1/3 size-32 rounded-full bg-amber-200/40 blur-2xl" />
            </div>
            <div className="relative flex items-start justify-between">
              <div>
                <Pill tone="dark">{HOMES.find((home) => home.key === pet.home)?.emoji} {locale === "fa" ? HOMES.find((home) => home.key === pet.home)?.fa : HOMES.find((home) => home.key === pet.home)?.en}</Pill>
                <h3 className="mt-2 text-[22px] font-semibold leading-tight">{pet.name}</h3>
                <p className="text-[11px] text-white/70">
                  {locale === "fa" ? petBreed?.fa : pet.breed} · {locale === "fa" ? "سطح دوستی" : "Friendship level"} {localizeDigits(level, locale)}
                </p>
              </div>
              <div className="text-end text-[10px]">
                <p className="text-white/60">{locale === "fa" ? "در انتظار پاداش" : "Daily reward"}</p>
                <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5">
                  <Gift size={10} /> {rewardAvailable ? (locale === "fa" ? "آماده" : "Ready") : locale === "fa" ? "بعداً" : "Later"}
                </p>
              </div>
            </div>

            <div className="relative my-4 grid place-items-center">
              <div className={cn("grid size-32 place-items-center rounded-full bg-white/15 text-[68px] ring-8 ring-white/10", reaction ? "animate-bounce" : "animate-float")}>
                <span>{petBreed?.emoji ?? "🐾"}</span>
              </div>
              {reaction ? (
                <div className="absolute -top-1 flex gap-1 text-[18px] animate-fade-up">
                  {[0, 1, 2].map((i) => <span key={i} style={{ animationDelay: `${i * 120}ms` }}>💗</span>)}
                </div>
              ) : null}
              <p className="mt-2 text-[10px] text-white/70">{reaction ?? (locale === "fa" ? "برای تعامل روی دکمه‌ها بزنید" : "Tap a care action to interact")}</p>
            </div>

            <div className="relative grid grid-cols-4 gap-1.5">
              {[
                { key: "hunger", icon: Utensils, label: locale === "fa" ? "سیری" : "Food", value: pet.hunger },
                { key: "happiness", icon: Heart, label: locale === "fa" ? "شادی" : "Joy", value: pet.happiness },
                { key: "energy", icon: Moon, label: locale === "fa" ? "انرژی" : "Energy", value: pet.energy },
                { key: "cleanliness", icon: Droplets, label: locale === "fa" ? "پاکی" : "Clean", value: pet.cleanliness },
              ].map((stat) => (
                <div key={stat.key} className="rounded-xl border border-white/15 bg-white/10 p-1.5 text-center backdrop-blur">
                  <stat.icon size={12} className="mx-auto text-white/70" />
                  <p className="mt-0.5 text-[12px] font-semibold tabular">{localizeDigits(stat.value, locale)}%</p>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full rounded-full bg-white/90" style={{ width: `${stat.value}%` }} />
                  </div>
                  <p className="mt-1 truncate text-[8px] text-white/60">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "مراقبت روزانه" : "Daily care"} subtitle={locale === "fa" ? "هر اقدام وضعیت و سکه‌ها را به‌روزرسانی می‌کند" : "Every action updates stats and coins"} icon={<Bone size={14} />} />
            <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
              {[
                { action: "feed", label: locale === "fa" ? "غذا" : "Feed", icon: Apple, tint: "bg-amber-50 text-amber-500" },
                { action: "water", label: locale === "fa" ? "آب" : "Water", icon: Droplets, tint: "bg-brand-50 text-brand-600" },
                { action: "play", label: locale === "fa" ? "بازی" : "Play", icon: Gamepad2, tint: "bg-violet-50 text-violet-600" },
                { action: "pet", label: locale === "fa" ? "نوازش" : "Pet", icon: Heart, tint: "bg-rose-50 text-rose-500" },
                { action: "clean", label: locale === "fa" ? "شست‌وشو" : "Clean", icon: ShowerHead, tint: "bg-mint-50 text-mint-500" },
                { action: "rest", label: locale === "fa" ? "خواب" : "Rest", icon: Moon, tint: "bg-canvas text-ink-soft" },
              ].map((item) => (
                <button
                  key={item.action}
                  onClick={() => void care(item.action, item.label)}
                  disabled={pending}
                  className="flex flex-col items-center gap-1 rounded-xl border border-line bg-white p-2 transition hover:border-brand-200 active:scale-95 disabled:opacity-60"
                >
                  <span className={cn("grid size-8 place-items-center rounded-lg", item.tint)}><item.icon size={14} /></span>
                  <span className="text-[9.5px] text-ink-soft">{item.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => void run("petReward")} disabled={pending || !rewardAvailable}>
                <Gift size={12} /> {locale === "fa" ? "پاداش روزانه (+۲۵)" : "Daily reward (+25)"}
              </Button>
              <Button size="sm" variant="soft" onClick={startGame}>
                <Gamepad2 size={12} /> {locale === "fa" ? "مینی‌گیم" : "Mini-game"}
              </Button>
              <span className="text-[9.5px] text-faint">{t("save")} · {locale === "fa" ? "ذخیره خودکار" : "auto-saved"}</span>
            </div>
          </Card>

          {game?.active ? (
            <Card className="relative h-52 overflow-hidden p-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium text-ink">{locale === "fa" ? "سیب را بگیر!" : "Catch the treat!"}</p>
                <Pill tone="violet">{localizeDigits(game.score, locale)} / {localizeDigits(game.target, locale)}</Pill>
              </div>
              <button
                onClick={() => void hitGame()}
                className="absolute grid size-12 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-rose-400 text-[22px] shadow-lg transition-all duration-200"
                style={{ insetInlineStart: `${game.position[0]}%`, top: `${game.position[1]}%` }}
                aria-label="game target"
              >
                🍎
              </button>
              <p className="absolute bottom-2 start-3 text-[9px] text-faint">{locale === "fa" ? "۵ بار لمس کنید تا بازی کامل شود." : "Tap 5 times to finish the round."}</p>
            </Card>
          ) : null}
        </div>

        <div className="space-y-3">
          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "سطح دوستی" : "Friendship"} subtitle={`${localizeDigits(pet.friendship, locale)} / 100`} icon={<Heart size={13} />} />
            <Progress value={pet.friendship} tone="violet" className="mt-2.5" />
            <p className="mt-1.5 text-[9.5px] text-faint">
              {locale === "fa" ? "غذا و بازی دوستی را افزایش می‌دهد." : "Feeding and playing increase friendship."}
            </p>
          </Card>

          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "لوازم و نشان‌ها" : "Accessories"} icon={<Crown size={13} />} />
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {ACCESSORIES.map((item) => {
                const unlocked = pet.friendship >= item.level * 2;
                return (
                  <div key={item.key} className={cn("rounded-xl border p-2 text-center", unlocked ? "border-brand-100 bg-brand-50/50" : "border-line bg-canvas/50 opacity-60")}>
                    <span className="text-[18px]">{item.emoji}</span>
                    <p className="mt-0.5 truncate text-[9.5px] text-ink">{locale === "fa" ? item.fa : item.en}</p>
                    <p className="text-[8px] text-faint">{unlocked ? (locale === "fa" ? "باز شده" : "Unlocked") : `${locale === "fa" ? "سطح" : "Lvl"} ${item.level}`}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "خانه حیوان" : "Pet home"} icon={<Home size={13} />} />
            <div className="mt-2 space-y-1.5">
              {HOMES.map((home) => {
                const unlocked = pet.friendship >= home.minFriendship * 4;
                return (
                  <button
                    key={home.key}
                    disabled={!unlocked}
                    onClick={() => void run("petHome", { home: home.key })}
                    className={cn("flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-start text-[10.5px]", pet.home === home.key ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-ink-soft disabled:text-faint")}
                  >
                    <span>{home.emoji}</span>
                    <span className="flex-1">{locale === "fa" ? home.fa : home.en}</span>
                    {pet.home === home.key ? <Check size={11} /> : !unlocked ? <span className="text-[8px] text-faint">{locale === "fa" ? "قفل" : "Locked"}</span> : null}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-3.5">
            <SectionTitle title={locale === "fa" ? "یادآور مراقبت" : "Care reminders"} icon={<Award size={13} />} />
            <div className="mt-2 flex items-center justify-between text-[10.5px]">
              <span className="text-muted">{locale === "fa" ? "یادآوری روزانه" : "Daily reminder"}</span>
              <button
                onClick={() => void run("updatePrefs", { petReminders: !workspace.prefs.petReminders })}
                className={cn("h-5 w-9 rounded-full transition", workspace.prefs.petReminders ? "bg-brand-500" : "bg-slate-200")}
                aria-label="pet reminders"
              >
                <span className={cn("block size-4 rounded-full bg-white transition-all", workspace.prefs.petReminders ? "ms-4" : "ms-0.5")} />
              </button>
            </div>
            <p className="mt-1 text-[9px] text-faint">
              {locale === "fa" ? "وضعیت حیوان در داشبورد نیز نمایش داده می‌شود." : "Pet status is also surfaced on your dashboards."}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- LIFE --------------------------------- */

export function LifeView() {
  const { workspace, t, locale, run, pending } = useOrbit();
  const [range, setRange] = useState<"today" | "week" | "month">("today");
  const [goalDraft, setGoalDraft] = useState({ title: "", horizon: "month" });
  const [taskDraft, setTaskDraft] = useState("");
  const occasions = useMemo(() => upcomingOccasions(locale, 4), [locale]);

  const now = new Date();
  const start = new Date(now);
  if (range === "today") start.setHours(0, 0, 0, 0);
  if (range === "week") start.setDate(now.getDate() - 6);
  if (range === "month") start.setDate(now.getDate() - 29);
  const end = new Date(now);
  if (range !== "today") end.setDate(now.getDate() + (range === "week" ? 7 : 14));

  const events = workspace.events.filter((event) => {
    const at = new Date(event.startsAt).getTime();
    return at >= start.getTime() && at <= end.getTime();
  });
  const tasks = events.filter((event) => event.type === "task");
  const done = tasks.filter((event) => event.done).length;
  const planners = [
    { key: "today", label: locale === "fa" ? "امروز" : "Today" },
    { key: "week", label: locale === "fa" ? "این هفته" : "This week" },
    { key: "month", label: locale === "fa" ? "این ماه" : "This month" },
  ] as const;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.025em] text-navy-900">
          <Target size={18} className="text-brand-600" /> ORBIT Life
        </h2>
        <p className="mt-0.5 text-[11.5px] text-muted">
          {locale === "fa" ? "اهداف، برنامه‌ریز روزانه و مناسبت‌های ایران" : "Goals, planners and Iranian occasions"}
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="p-3.5">
          <SectionTitle title={locale === "fa" ? "برنامه‌ریز" : "Planner"} subtitle={`${localizeDigits(done, locale)} / ${localizeDigits(tasks.length, locale)} ${t("tasksLabel")}`} icon={<CalendarDays size={14} />} />
          <div className="mt-2 flex gap-1">
            {planners.map((item) => (
              <button key={item.key} onClick={() => setRange(item.key)} className={cn("flex-1 rounded-lg border px-1 py-1 text-[10px]", range === item.key ? "border-brand-200 bg-brand-50 font-medium text-brand-600" : "border-line bg-white text-muted")}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-2 space-y-1">
            {events.slice(0, 5).map((event) => (
              <button key={event.id} onClick={() => event.type === "task" ? void run("toggleTask", { id: event.id }) : undefined} className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-start hover:bg-canvas/60">
                {event.type === "task" ? (
                  <span className={cn("grid size-4 shrink-0 place-items-center rounded-[5px] border", event.done ? "border-brand-500 bg-brand-500 text-white" : "border-line text-transparent")}><Check size={9} strokeWidth={3} /></span>
                ) : <span className="size-1.5 shrink-0 rounded-full bg-violet-500" />}
                <span className={cn("flex-1 truncate text-[10.5px]", event.done ? "text-faint line-through" : "text-ink")}>{event.title}</span>
                <span className="shrink-0 text-[8.5px] text-faint">{formatJalali(event.startsAt, locale, { short: true })}</span>
              </button>
            ))}
            {events.length === 0 ? <p className="py-2 text-[10px] text-muted">{locale === "fa" ? "برنامه‌ای در این بازه نیست." : "Nothing scheduled in this range."}</p> : null}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); if (taskDraft.trim()) { void run("addTask", { title: taskDraft }); setTaskDraft(""); } }} className="mt-2 flex items-center gap-1 rounded-lg border border-line bg-canvas/60 p-1 ps-2">
            <Plus size={12} className="text-faint" />
            <input value={taskDraft} onChange={(event) => setTaskDraft(event.target.value)} placeholder={locale === "fa" ? "کار جدید…" : "New task…"} className="h-6 min-w-0 flex-1 bg-transparent text-[10.5px] outline-none placeholder:text-faint" />
            <button type="submit" className="rounded-md bg-navy-900 px-2 py-0.5 text-[9.5px] text-white">{t("add")}</button>
          </form>
        </Card>

        <Card className="p-3.5 lg:col-span-2">
          <SectionTitle title={locale === "fa" ? "اهداف من" : "My goals"} subtitle={`${localizeDigits(workspace.goals.filter((goal) => goal.done).length, locale)} ${locale === "fa" ? "تکمیل‌شده" : "completed"}`} icon={<TrendingUp size={14} />} />
          <div className="mt-2.5 space-y-2">
            {workspace.goals.map((goal) => {
              const pct = Math.round((goal.progress / Math.max(1, goal.target)) * 100);
              return (
                <div key={goal.id} className="rounded-xl border border-line bg-white p-2.5">
                  <div className="flex items-center gap-2">
                    <span className={cn("grid size-6 shrink-0 place-items-center rounded-lg", goal.done ? "bg-mint-50 text-mint-500" : "bg-brand-50 text-brand-600")}>
                      {goal.done ? <Check size={12} /> : <Flag size={12} />}
                    </span>
                    <p className={cn("min-w-0 flex-1 truncate text-[11px] font-medium", goal.done ? "text-faint line-through" : "text-ink")}>{goal.title}</p>
                    <Pill tone={goal.horizon === "week" ? "blue" : goal.horizon === "month" ? "violet" : "mint"}>
                      {goal.horizon === "week" ? (locale === "fa" ? "هفتگی" : "week") : goal.horizon === "month" ? (locale === "fa" ? "ماهانه" : "month") : locale === "fa" ? "سالانه" : "year"}
                    </Pill>
                    <button onClick={() => void run("deleteGoal", { id: goal.id })} aria-label="delete" className="grid size-6 place-items-center rounded-md text-faint hover:bg-rose-50 hover:text-rose-500"><Trash2 size={11} /></button>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Progress value={pct} tone={goal.done ? "mint" : "blue"} height="h-1" className="flex-1" />
                    <span className="w-8 text-end text-[9.5px] tabular text-muted">{localizeDigits(pct, locale)}%</span>
                    <div className="flex gap-1">
                      <button onClick={() => void run("updateGoal", { id: goal.id, progress: goal.progress + 1 })} disabled={pending} className="rounded-md border border-line px-1 text-[9.5px] text-ink-soft">+1</button>
                      <button onClick={() => void run("updateGoal", { id: goal.id, progress: goal.target })} disabled={pending} className="rounded-md bg-brand-50 px-1.5 text-[9.5px] text-brand-600">{t("done")}</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (goalDraft.title.trim()) {
                void run("createGoal", { title: goalDraft.title, horizon: goalDraft.horizon, target: 100 });
                setGoalDraft({ title: "", horizon: "month" });
              }
            }}
            className="mt-2 flex flex-wrap items-center gap-1.5"
          >
            <input value={goalDraft.title} onChange={(event) => setGoalDraft({ ...goalDraft, title: event.target.value })} placeholder={locale === "fa" ? "هدف جدید…" : "New goal…"} className={cn(inputClass, "h-8 flex-1 py-1 text-[10.5px]")} />
            <select value={goalDraft.horizon} onChange={(event) => setGoalDraft({ ...goalDraft, horizon: event.target.value })} className={cn(inputClass, "h-8 w-24 py-1 text-[10.5px]")}>
              <option value="week">{locale === "fa" ? "هفتگی" : "Weekly"}</option>
              <option value="month">{locale === "fa" ? "ماهانه" : "Monthly"}</option>
              <option value="year">{locale === "fa" ? "سالانه" : "Yearly"}</option>
            </select>
            <Button type="submit" size="sm"><Plus size={12} /> {t("add")}</Button>
          </form>
        </Card>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card className="p-3.5">
          <SectionTitle title={locale === "fa" ? "مناسبت‌های پیش‌رو" : "Upcoming occasions"} subtitle={locale === "fa" ? "تقویم هجری شمسی" : "Solar Hijri calendar"} icon={<Star size={14} />} />
          <div className="mt-2 space-y-1.5">
            {occasions.map((item) => (
              <div key={`${item.month}-${item.day}-${item.label}`} className="flex items-center gap-2 rounded-xl border border-line bg-white p-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-[11px] font-semibold tabular text-amber-500">{localizeDigits(item.day, locale)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10.5px] font-medium text-ink">{item.label}</p>
                  <p className="text-[8.5px] text-faint">{localizeDigits(item.day, locale)} {["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"][item.month - 1]} {localizeDigits(item.year, locale)}</p>
                </div>
                {item.official ? <Pill tone="rose">{locale === "fa" ? "تعطیل رسمی" : "Public holiday"}</Pill> : <Pill tone="neutral">{locale === "fa" ? "مناسبت" : "Occasion"}</Pill>}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-3.5">
          <SectionTitle title={locale === "fa" ? "تقویم امروز" : "Today"} subtitle={formatJalali(new Date(), locale)} icon={<CalendarDays size={14} />} />
          <div className="mt-2 grid grid-cols-7 gap-1">
            {JALALI_WEEKDAYS_FA.map((day) => (
              <div key={day} className="text-center text-[8.5px] text-faint">{locale === "fa" ? day.slice(0, 1) : day.slice(0, 1)}</div>
            ))}
            {Array.from({ length: 7 }, (_, index) => {
              const date = new Date();
              date.setDate(date.getDate() - toJalaali(new Date()).jd + 1 + index);
              const { jd } = toJalaali(date);
              const isToday = date.toDateString() === new Date().toDateString();
              return (
                <div key={index} className={cn("grid aspect-square place-items-center rounded-lg text-[10px] tabular", isToday ? "bg-navy-900 font-semibold text-white" : "bg-canvas/60 text-ink-soft")}>
                  {localizeDigits(jd, locale)}
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[9px] text-faint">
            {locale === "fa" ? "تعطیلات رسمی ثابت شمسی نمایش داده می‌شود؛ مناسبت‌های قمری متغیر هستند." : "Fixed Solar Hijri public holidays are shown; lunar occasions vary yearly."}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[
              { label: t("navNotes"), value: workspace.notes.length },
              { label: t("tasksLabel"), value: workspace.events.filter((event) => event.type === "task").length },
              { label: locale === "fa" ? "رویداد" : "Events", value: workspace.events.filter((event) => event.type === "event").length },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-canvas/60 px-2 py-1.5 text-center">
                <p className="text-[12px] font-semibold tabular text-ink">{localizeDigits(item.value, locale)}</p>
                <p className="text-[8.5px] text-muted">{item.label}</p>
              </div>
            ))}
          </div>
          {pending ? <p className="mt-2 inline-flex items-center gap-1 text-[9px] text-muted"><Loader2 size={10} className="animate-spin" /> {t("saving")}</p> : null}
          <p className="mt-2 text-[8.5px] text-faint">{formatDate(now.toISOString(), locale, { weekday: "long", month: "short", day: "numeric" })} · {formatTime(now.toISOString(), locale)}</p>
        </Card>
      </div>
    </div>
  );
}
