import type { Locale } from "./types";

export function intlLocale(locale: Locale) {
  // Persian UI with Gregorian calendar keeps grid math and labels aligned.
  return locale === "fa" ? "fa-IR-u-ca-gregory" : "en-US";
}

type Pair = [en: string, fa: string];

export const dict = {
  brandTagline: ["Your Digital Command Center", "مرکز فرمان دیجیتال شما"],
  navDashboard: ["Dashboard", "داشبورد"],
  navNotes: ["Notes", "یادداشت‌ها"],
  navFiles: ["Files", "فایل‌ها"],
  navCalendar: ["Calendar", "تقویم"],
  navFinance: ["Finance", "امور مالی"],
  navAssistant: ["ORBIT AI", "هوش مصنوعی اوربیت"],
  navDevices: ["Devices", "دستگاه‌ها"],
  navSettings: ["Settings", "تنظیمات"],
  navLife: ["ORBIT Life", "اوربیت لایف"],
  navMarket: ["Market", "بازار"],
  navPets: ["Pets", "حیوانات"],
  navConnect: ["Connect", "اتصال"],
  navRadar: ["Radar", "رادار"],
  navVault: ["Vault", "گنجینه"],
  navWeather: ["Weather", "آب‌وهوا"],
  navTimeline: ["Timeline", "تایم‌لاین"],
  navSpace: ["Space", "فضا"],
  navHome: ["Home", "خانه"],
  navMore: ["More", "بیشتر"],
  navSearch: ["Search", "جستجو"],
  navNotifications: ["Notifications", "اعلان‌ها"],
  navProfile: ["Profile", "پروفایل"],
  navWorkspace: ["Workspace", "فضای کاری"],
  navSystem: ["System", "سیستم"],

  search: ["Search", "جستجو"],
  searchPlaceholder: ["Search notes, files, events…", "جستجوی یادداشت، فایل و رویداد…"],
  searchEverything: ["Search everything", "جستجو در همه‌جا"],
  searchHint: ["Type to search your whole workspace", "برای جستجو در فضای کاری تایپ کنید"],
  results: ["results", "نتیجه"],
  noResults: ["Nothing matches that search yet.", "نتیجه‌ای برای این جستجو پیدا نشد."],
  notesResults: ["Notes", "یادداشت‌ها"],
  filesResults: ["Files", "فایل‌ها"],
  eventsResults: ["Events & tasks", "رویدادها و کارها"],
  quickNav: ["Jump to", "پرش به"],
  filters: ["Filters", "فیلترها"],
  recentSearches: ["Recent", "اخیر"],

  seeAll: ["See all", "مشاهده همه"],
  viewAll: ["View all", "همه"],
  add: ["Add", "افزودن"],
  save: ["Save", "ذخیره"],
  cancel: ["Cancel", "انصراف"],
  done: ["Done", "انجام شد"],
  today: ["Today", "امروز"],
  tomorrow: ["Tomorrow", "فردا"],
  all: ["All", "همه"],
  close: ["Close", "بستن"],
  delete: ["Delete", "حذف"],
  pin: ["Pin", "سنجاق"],
  pinned: ["Pinned", "سنجاق‌شده"],
  create: ["Create", "سازنده"],
  loading: ["Loading…", "در حال بارگذاری…"],
  quickActions: ["Quick actions", "دسترسی سریع"],
  recent: ["Recent", "اخیر"],
  markAllRead: ["Mark all read", "خواندن همه"],
  profile: ["Profile", "پروفایل"],
  signOut: ["Sign out", "خروج"],
  language: ["Language", "زبان"],
  english: ["English", "انگلیسی"],
  persian: ["فارسی", "فارسی"],
  saved: ["Saved", "ذخیره شد"],
  minimizing: ["Working…", "در حال انجام…"],
  optional: ["optional", "اختیاری"],

  goodMorning: ["Good morning", "صبح بخیر"],
  goodAfternoon: ["Good afternoon", "بعدازظهر بخیر"],
  goodEvening: ["Good evening", "شب بخیر"],
  welcomeBack: ["Welcome back", "خوش آمدید"],
  dashboardSubtitle: [
    "Everything across your devices, in one calm place.",
    "همه‌چیز در همه دستگاه‌های شما، در یک جای آرام.",
  ],
  dailyTasks: ["Daily tasks", "کارهای روزانه"],
  tasksDone: ["tasks completed", "کار انجام‌شده"],
  storage: ["Storage", "فضای ذخیره‌سازی"],
  monthlyExpenses: ["Monthly expenses", "هزینه‌های ماه"],
  upcomingEvents: ["Upcoming events", "رویدادهای پیش‌رو"],
  recentNotes: ["Recent notes", "یادداشت‌های اخیر"],
  aiTitle: ["ORBIT AI", "هوش مصنوعی اوربیت"],
  aiSubtitle: ["Your personal copilot", "همراه هوشمند شخصی"],
  aiCta: ["Ask ORBIT anything", "از اوربیت بپرسید"],
  aiCardLine: [
    "Summarize my week and plan tomorrow.",
    "هفته‌ام را خلاصه کن و فردا را برنامه‌ریزی کن.",
  ],
  weather: ["Weather", "آب‌وهوا"],
  humidity: ["Humidity", "رطوبت"],
  wind: ["Wind", "باد"],
  online: ["Online", "آنلاین"],
  offline: ["Offline", "آفلاین"],
  idle: ["Idle", "بی‌کار"],
  devicesOnline: ["Devices online", "دستگاه‌های آنلاین"],
  connectedDevices: ["Connected devices", "دستگاه‌های متصل"],
  cloudStorage: ["Cloud storage", "فضای ابری"],
  recentActivity: ["Recent activity", "فعالیت‌های اخیر"],
  financialOverview: ["Financial overview", "نمای کلی مالی"],
  income: ["Income", "درآمد"],
  expenses: ["Expenses", "هزینه‌ها"],
  balance: ["Balance", "موجودی"],
  thisMonth: ["This month", "این ماه"],
  free: ["free", "آزاد"],
  used: ["used", "استفاده‌شده"],
  syncedJustNow: ["Synced just now", "همین حالا همگام شد"],
  allCaughtUp: ["You're all caught up", "همه‌چیز مرتب است"],
  todayFocus: ["Today's focus", "تمرکز امروز"],
  openWorkspace: ["Open workspace", "ورود به فضای کاری"],

  notesSubtitle: ["Capture ideas, clipped to every device.", "ایده‌ها را ثبت کنید، روی همه دستگاه‌ها."],
  newNote: ["New note", "یادداشت جدید"],
  noteTitlePlaceholder: ["Note title", "عنوان یادداشت"],
  noteBodyPlaceholder: ["Start writing…", "شروع نوشتن…"],
  tag: ["Tag", "برچسب"],
  emptyNotes: ["No notes here yet.", "هنوز یادداشتی نیست."],
  notesCount: ["notes", "یادداشت"],
  updated: ["Updated", "به‌روزشده"],
  editNote: ["Edit note", "ویرایش یادداشت"],
  saveNote: ["Save note", "ذخیره یادداشت"],

  filesSubtitle: ["Smart files, organized automatically.", "فایل‌های هوشمند، مرتب‌شده خودکار."],
  folders: ["Folders", "پوشه‌ها"],
  documents: ["Documents", "اسناد"],
  name: ["Name", "نام"],
  size: ["Size", "حجم"],
  modified: ["Modified", "تغییر یافته"],
  starred: ["Starred", "ستاره‌دار"],
  storageUsed: ["Storage used", "فضای استفاده‌شده"],
  upload: ["Upload", "بارگذاری"],
  newFolder: ["New folder", "پوشه جدید"],
  emptyFiles: ["This folder is empty.", "این پوشه خالی است."],
  filesCount: ["items", "مورد"],
  sortBy: ["Sort", "ترتیب"],

  calendarSubtitle: ["Plan the month, protect your focus.", "ماه را برنامه‌ریزی کنید، تمرکز را حفظ کنید."],
  agenda: ["Agenda", "دستور کار"],
  addEvent: ["Add event", "افزودن رویداد"],
  noEvents: ["No events on this day.", "رویدادی در این روز نیست."],
  focusTime: ["Focus block", "زمان تمرکز"],
  meeting: ["Meeting", "جلسه"],
  personal: ["Personal", "شخصی"],
  travel: ["Travel", "سفر"],
  tasksLabel: ["Tasks", "کارها"],
  monthView: ["Month", "ماه"],
  weekView: ["Week", "هفته"],
  eventTitlePlaceholder: ["Event title", "عنوان رویداد"],
  eventLocationPlaceholder: ["Location or meeting link", "مکان یا لینک جلسه"],

  financeSubtitle: ["Every rial and cent, clearly tracked.", "همه درآمد و هزینه، شفاف و دقیق."],
  addTransaction: ["Add transaction", "ثبت تراکنش"],
  category: ["Category", "دسته"],
  amount: ["Amount", "مبلغ"],
  description: ["Description", "شرح"],
  transactionType: ["Type", "نوع"],
  inflow: ["Income", "درآمد"],
  outflow: ["Expense", "هزینه"],
  spendingByCategory: ["Spending by category", "هزینه به تفکیک دسته"],
  noTransactions: ["No transactions recorded yet.", "هنوز تراکنشی ثبت نشده."],
  last6Months: ["Last 6 months", "۶ ماه گذشته"],
  transactions: ["Transactions", "تراکنش‌ها"],
  budget: ["Monthly budget", "بودجه ماه"],
  ofBudget: ["of budget used", "از بودجه استفاده شده"],

  assistantSubtitle: [
    "A calm copilot for your notes, files and plans.",
    "دستیار آرامی برای یادداشت‌ها، فایل‌ها و برنامه‌های شما.",
  ],
  askAnything: ["Ask ORBIT anything…", "هر چیزی از اوربیت بپرسید…"],
  thinking: ["ORBIT is thinking", "اوربیت در حال فکر کردن"],
  suggestions: ["Try asking", "امتحان کنید"],
  newChat: ["New chat", "گفتگوی جدید"],
  clearChat: ["Clear conversation", "پاک‌کردن گفتگو"],
  assistantGreeting: [
    "Good to see you. I've synced your workspace across 3 devices. What should we work on?",
    "خوشحالم که شما را می‌بینم. فضای کاری شما روی ۳ دستگاه همگام شد. روی چه چیزی کار کنیم؟",
  ],
  suggestion1: ["Summarize my week", "هفته‌ام را خلاصه کن"],
  suggestion2: ["Plan tomorrow", "فردا را برنامه‌ریزی کن"],
  suggestion3: ["Where did I spend most?", "بیشترین هزینه کجا بود؟"],
  suggestion4: ["Find my design files", "فایل‌های طراحی‌ام را پیدا کن"],
  orbMemory: ["Workspace context", "زمینه فضای کاری"],
  sources: ["sources", "منبع"],

  devicesSubtitle: ["Every screen, in perfect sync.", "هر نمایشگر، در همگام‌سازی کامل."],
  battery: ["Battery", "باتری"],
  lastSync: ["Last sync", "آخرین همگام‌سازی"],
  syncNow: ["Sync now", "همگام‌سازی"],
  currentDevice: ["This device", "این دستگاه"],
  crossDeviceSync: ["Cross-device sync", "همگام‌سازی بین دستگاه‌ها"],
  deviceStorage: ["Device storage", "حافظه دستگاه"],
  connected: ["Connected", "متصل"],
  paused: ["Paused", "متوقف"],
  syncComplete: ["All devices are in sync", "همه دستگاه‌ها همگام هستند"],

  settingsSubtitle: ["Tune ORBIT to the way you work.", "اوربیت را با روش کار خود تنظیم کنید."],
  general: ["General", "عمومی"],
  appearance: ["Appearance", "ظاهر"],
  account: ["Account", "حساب"],
  preferences: ["Preferences", "ترجیحات"],
  security: ["Security", "امنیت"],
  twoFactor: ["Two-factor authentication", "احراز هویت دو مرحله‌ای"],
  quietHours: ["Quiet hours", "ساعات آرام"],
  weeklyReport: ["Weekly digest", "خلاصه هفتگی"],
  syncAcrossDevices: ["Sync across devices", "همگام‌سازی بین دستگاه‌ها"],
  memberSince: ["Member since", "عضو از"],
  plan: ["Plan", "طرح"],
  saveChanges: ["Save changes", "ذخیره تغییرات"],
  light: ["Light", "روشن"],
  dark: ["Dark", "تیره"],
  system: ["System", "سیستم"],
  accent: ["Accent", "رنگ تأکیدی"],
  blue: ["Orbit blue", "آبی اوربیت"],
  violet: ["Nebula violet", "بنفش سحابی"],
  startWeek: ["Start week on", "شروع هفته"],
  monday: ["Monday", "دوشنبه"],
  sunday: ["Sunday", "یکشنبه"],
  appVersion: ["Version", "نسخه"],
  platforms: ["Platforms", "پلتفرم‌ها"],
  timeZone: ["Time zone", "منطقه زمانی"],
  theme: ["Theme", "پوسته"],
  typography: ["Typography", "تایپوگرافی"],
  saving: ["Saving…", "در حال ذخیره…"],

  onboardingSkip: ["Skip", "رد کردن"],
  next: ["Next", "بعدی"],
  back: ["Back", "قبلی"],
  getStarted: ["Get started", "شروع کنیم"],
  signIn: ["Sign in", "ورود"],
  signUp: ["Create account", "ساخت حساب"],
  email: ["Email", "ایمیل"],
  password: ["Password", "گذرواژه"],
  fullName: ["Full name", "نام کامل"],
  continueDemo: ["Continue as Sara (demo)", "ادامه با سارا (نمایشی)"],
  haveAccount: ["Already have an account?", "حساب دارید؟"],
  noAccount: ["New to ORBIT?", "تازه‌وارد اوربیت هستید؟"],
  authSubtitle: ["Sign in to sync your command center.", "برای همگام‌سازی وارد شوید."],
  authError: ["Those credentials don't match our records.", "این اطلاعات با حساب ما مطابقت ندارد."],
  onboard1Title: ["One workspace, every device", "یک فضای کاری، همه دستگاه‌ها"],
  onboard1Body: ["Notes, files and plans follow you from Windows to Android.", "یادداشت‌ها، فایل‌ها و برنامه‌ها از ویندوز تا اندروید همراه شما هستند."],
  onboard2Title: ["Your day, already organized", "روز شما، از پیش مرتب"],
  onboard2Body: ["Tasks, calendar and expenses arranged around your focus.", "کارها، تقویم و هزینه‌ها پیرامون تمرکز شما."],
  onboard3Title: ["An AI that knows your orbit", "هوش مصنوعی که اوربیت شما را می‌شناسد"],
  onboard3Body: ["Ask for summaries, plans and answers from your own data.", "درخواست خلاصه، برنامه و پاسخ از داده‌های خودتان."],
  turnOn: ["Turn on", "روشن"],
  turnOff: ["Turn off", "خاموش"],
  notificationsEmpty: ["No new notifications", "اعلان جدیدی نیست"],
  todayAgenda: ["Today's agenda", "برنامه امروز"],
  goodNight: ["Good night", "شب بخیر"],
  mobilePreview: ["Android preview", "نمایش اندروید"],
  desktopPreview: ["Windows preview", "نمایش ویندوز"],
  weatherCity: ["Tehran", "تهران"],
} as const satisfies Record<string, Pair>;

export type DictKey = keyof typeof dict;

export function createTranslator(locale: Locale) {
  return (key: DictKey, vars?: Record<string, string | number>) => {
    const pair = dict[key];
    let text: string = pair ? pair[locale === "fa" ? 1 : 0] : String(key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  };
}

export type Translator = ReturnType<typeof createTranslator>;

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFaDigits(input: string | number) {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function localizeDigits(input: string | number, locale: Locale) {
  return locale === "fa" ? toFaDigits(input) : String(input);
}

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale(locale)).format(value);
}

export function formatMoney(cents: number, locale: Locale, compact = false) {
  const value = cents / 100;
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: compact ? 1 : 0,
    notation: compact ? "compact" : "standard",
  }).format(value);
}

export function formatDate(
  iso: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) {
  return new Intl.DateTimeFormat(intlLocale(locale), options).format(
    new Date(iso),
  );
}

export function formatTime(
  iso: string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" },
) {
  return new Intl.DateTimeFormat(intlLocale(locale), options).format(
    new Date(iso),
  );
}

export function relativeTime(iso: string, locale: Locale) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), {
    numeric: "auto",
  });
  if (Math.abs(minutes) < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(-hours, "hour");
  const days = Math.round(hours / 24);
  return rtf.format(-days, "day");
}

export function greetingKey(date = new Date()): DictKey {
  const h = date.getHours();
  if (h < 12) return "goodMorning";
  if (h < 18) return "goodAfternoon";
  return "goodEvening";
}
