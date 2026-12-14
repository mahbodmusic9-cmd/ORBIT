"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileArchive,
  FileAudio,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Files as FilesIcon,
  Folder,
  FolderPlus,
  HardDrive,
  LayoutGrid,
  List,
  Loader2,
  MapPin,
  NotebookPen,
  Pin,
  Plus,
  Search,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  Upload,
  Wallet,
} from "lucide-react";
import { useOrbit } from "@/components/orbit-provider";
import {
  AreaChart,
  Button,
  Card,
  Donut,
  EmptyState,
  Field,
  IconButton,
  Modal,
  Pill,
  Progress,
  SectionTitle,
  cn,
  inputClass,
} from "@/components/ui";
import {
  formatDate,
  formatMoney,
  formatTime,
  intlLocale,
  localizeDigits,
  relativeTime,
} from "@/lib/i18n";
import { upcomingEvents } from "@/lib/metrics";
import type { FileKind, Note } from "@/lib/types";

const TAGS = ["Design", "Work", "Product", "Finance", "Personal", "AI"];

const FILE_ICONS: Record<FileKind, typeof FileText> = {
  folder: Folder,
  doc: FileText,
  pdf: FileText,
  image: FileImage,
  video: FileImage,
  audio: FileAudio,
  archive: FileArchive,
  sheet: FileSpreadsheet,
  design: LayoutGrid,
  code: FileCode2,
};

const FILE_TINTS: Record<FileKind, string> = {
  folder: "bg-brand-50 text-brand-600",
  doc: "bg-canvas text-ink-soft",
  pdf: "bg-rose-50 text-rose-500",
  image: "bg-violet-50 text-violet-600",
  video: "bg-amber-50 text-amber-500",
  audio: "bg-mint-50 text-mint-500",
  archive: "bg-canvas text-muted",
  sheet: "bg-mint-50 text-mint-500",
  design: "bg-brand-50 text-brand-600",
  code: "bg-navy-800/5 text-navy-800",
};

function ModuleHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-navy-900">{title}</h2>
        <p className="mt-0.5 text-[12px] text-muted">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/* ------------------------------- NOTES ------------------------------- */

export function NotesModule() {
  const { workspace, t, locale, run, pending } = useOrbit();
  const [tag, setTag] = useState("all");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<{ id?: string; title: string; body: string; tag: string } | null>(null);

  const notes = useMemo(() => {
    const filtered = workspace.notes.filter((note) => {
      const matchesTag = tag === "all" || note.tag === tag;
      const matchesQuery =
        !query.trim() ||
        note.title.toLowerCase().includes(query.toLowerCase()) ||
        note.body.toLowerCase().includes(query.toLowerCase());
      return matchesTag && matchesQuery;
    });
    return [...filtered].sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [workspace.notes, tag, query]);

  const save = async () => {
    if (!draft) return;
    if (draft.id) {
      await run("updateNote", { id: draft.id, title: draft.title, body: draft.body, tag: draft.tag });
    } else {
      await run("createNote", { title: draft.title, body: draft.body, tag: draft.tag });
    }
    setDraft(null);
  };

  return (
    <div className="space-y-4">
      <ModuleHeader title={t("navNotes")} subtitle={t("notesSubtitle")}>
        <div className="flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-2.5">
          <Search size={13} className="text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`${t("search")}…`}
            className="h-7 w-36 bg-transparent text-[11.5px] outline-none placeholder:text-faint"
          />
        </div>
        <Button size="sm" onClick={() => setDraft({ title: "", body: "", tag: "Personal" })}>
          <Plus size={13} /> {t("newNote")}
        </Button>
      </ModuleHeader>

      <div className="flex flex-wrap items-center gap-1.5">
        {["all", ...TAGS].map((item) => (
          <button
            key={item}
            onClick={() => setTag(item)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[11px] font-medium transition",
              tag === item
                ? "border-brand-200 bg-brand-50 text-brand-600"
                : "border-line bg-white text-muted hover:border-brand-200 hover:text-ink",
            )}
          >
            {item === "all" ? t("all") : item}
            <span className="ms-1.5 text-[9.5px] text-faint">
              {item === "all" ? workspace.notes.length : workspace.notes.filter((note) => note.tag === item).length}
            </span>
          </button>
        ))}
      </div>

      {notes.length === 0 ? (
        <Card className="p-6">
          <EmptyState icon={<NotebookPen size={18} />} title={t("emptyNotes")} />
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {notes.map((note) => (
            <article
              key={note.id}
              onClick={() => setDraft({ id: note.id, title: note.title, body: note.body, tag: note.tag })}
              className="group flex cursor-pointer flex-col rounded-2xl border border-line bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <Pill tone={note.tag === "Design" ? "violet" : note.tag === "Finance" ? "amber" : note.tag === "AI" ? "mint" : "blue"}>
                  {note.tag}
                </Pill>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      void run("togglePin", { id: note.id });
                    }}
                    aria-label={t("pin")}
                    className={cn(
                      "grid size-6 place-items-center rounded-md transition",
                      note.pinned ? "bg-brand-50 text-brand-600" : "text-faint opacity-0 hover:bg-canvas group-hover:opacity-100",
                    )}
                  >
                    <Pin size={12} className={note.pinned ? "fill-brand-500" : ""} />
                  </button>
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      void run("deleteNote", { id: note.id });
                    }}
                    aria-label={t("delete")}
                    className="grid size-6 place-items-center rounded-md text-faint opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <h3 className="mt-2.5 text-[13px] font-semibold leading-snug text-ink">{note.title}</h3>
              <p className="mt-1.5 line-clamp-4 whitespace-pre-line text-[11.5px] leading-relaxed text-muted">{note.body}</p>
              <div className="mt-auto flex items-center justify-between border-t border-line-soft pt-2.5 text-[10px] text-faint">
                <span className="inline-flex items-center gap-1">
                  <Clock size={10} /> {relativeTime(note.updatedAt, locale)}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-brand-600 opacity-0 transition group-hover:opacity-100">
                  {t("editNote")} <ArrowRight size={10} className="rtl:rotate-180" />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title={draft?.id ? t("editNote") : t("newNote")}
        footer={
          <>
            <Button variant="ghost" size="md" onClick={() => setDraft(null)}>{t("cancel")}</Button>
            <Button size="md" onClick={() => void save()} disabled={pending}>
              {pending ? <Loader2 size={13} className="animate-spin" /> : null} {t("saveNote")}
            </Button>
          </>
        }
      >
        <Field label={t("noteTitlePlaceholder")}>
          <input
            autoFocus
            value={draft?.title ?? ""}
            onChange={(event) => setDraft((prev) => (prev ? { ...prev, title: event.target.value } : prev))}
            className={inputClass}
            placeholder={t("noteTitlePlaceholder")}
          />
        </Field>
        <Field label={t("tag")}>
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((item) => (
              <button
                key={item}
                onClick={() => setDraft((prev) => (prev ? { ...prev, tag: item } : prev))}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] transition",
                  draft?.tag === item ? "border-brand-300 bg-brand-50 text-brand-600" : "border-line bg-white text-muted hover:text-ink",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </Field>
        <Field label={t("noteBodyPlaceholder")}>
          <textarea
            rows={7}
            value={draft?.body ?? ""}
            onChange={(event) => setDraft((prev) => (prev ? { ...prev, body: event.target.value } : prev))}
            className={cn(inputClass, "resize-none leading-relaxed")}
            placeholder={t("noteBodyPlaceholder")}
          />
        </Field>
      </Modal>
    </div>
  );
}

/* ------------------------------- FILES ------------------------------- */

export function FilesModule() {
  const { workspace, t, locale, metrics, run, pending } = useOrbit();
  const [folder, setFolder] = useState("All");
  const [query, setQuery] = useState("");
  const [starredOnly, setStarredOnly] = useState(false);
  const [dense, setDense] = useState(true);
  const [modal, setModal] = useState<"folder" | "upload" | null>(null);
  const [name, setName] = useState("");

  const folders = useMemo(() => {
    const map = new Map<string, number>();
    workspace.files.forEach((file) => map.set(file.folder, (map.get(file.folder) ?? 0) + 1));
    return [...map.entries()];
  }, [workspace.files]);

  const files = useMemo(
    () =>
      workspace.files.filter((file) => {
        const matchFolder = folder === "All" || file.folder === folder;
        const matchQuery = !query.trim() || file.name.toLowerCase().includes(query.toLowerCase());
        const matchStar = !starredOnly || file.starred;
        return matchFolder && matchQuery && matchStar;
      }),
    [workspace.files, folder, query, starredOnly],
  );

  const submit = async () => {
    if (!name.trim()) return;
    if (modal === "folder") {
      await run("createFolder", { name, folder: folder === "All" ? "Documents" : folder });
    } else {
      await run("uploadFile", {
        name,
        kind: name.endsWith(".pdf") ? "pdf" : name.endsWith(".png") || name.endsWith(".jpg") ? "image" : "doc",
        folder: folder === "All" ? "Documents" : folder,
        sizeMb: 4,
      });
    }
    setName("");
    setModal(null);
  };

  return (
    <div className="space-y-4">
      <ModuleHeader title={t("navFiles")} subtitle={t("filesSubtitle")}>
        <Button variant="secondary" size="sm" onClick={() => setModal("folder")}>
          <FolderPlus size={13} /> {t("newFolder")}
        </Button>
        <Button size="sm" onClick={() => setModal("upload")}>
          <Upload size={13} /> {t("upload")}
        </Button>
      </ModuleHeader>

      <div className="grid gap-4 xl:grid-cols-[224px_minmax(0,1fr)]">
        <div className="space-y-3">
          <Card className="p-2">
            <button
              onClick={() => setFolder("All")}
              className={cn(
                "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] transition",
                folder === "All" ? "bg-brand-50 font-medium text-brand-600" : "text-ink-soft hover:bg-canvas",
              )}
            >
              <HardDrive size={14} /> <span className="flex-1 text-start">{t("all")}</span>
              <span className="text-[10px] text-faint">{workspace.files.length}</span>
            </button>
            {folders.map(([name, count]) => (
              <button
                key={name}
                onClick={() => setFolder(name)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] transition",
                  folder === name ? "bg-brand-50 font-medium text-brand-600" : "text-ink-soft hover:bg-canvas",
                )}
              >
                <Folder size={14} className={folder === name ? "text-brand-500" : "text-muted"} />
                <span className="flex-1 truncate text-start">{name}</span>
                <span className="text-[10px] text-faint">{count}</span>
              </button>
            ))}
            <button
              onClick={() => setStarredOnly((value) => !value)}
              className={cn(
                "mt-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] transition",
                starredOnly ? "bg-amber-50 font-medium text-amber-500" : "text-ink-soft hover:bg-canvas",
              )}
            >
              <Star size={14} className={starredOnly ? "fill-amber-400 text-amber-400" : "text-muted"} />
              <span className="flex-1 text-start">{t("starred")}</span>
              <span className="text-[10px] text-faint">{workspace.files.filter((file) => file.starred).length}</span>
            </button>
          </Card>

          <Card className="p-3.5">
            <p className="text-[11px] font-semibold text-ink">{t("storageUsed")}</p>
            <div className="mt-2.5 flex items-center gap-3">
              <Donut value={metrics.storagePct} size={62} stroke={6}>
                <span className="text-[11.5px] font-semibold tabular text-ink">{localizeDigits(metrics.storagePct, locale)}%</span>
              </Donut>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold tabular text-ink">
                  {localizeDigits(metrics.storageUsedGb, locale)} / {localizeDigits(metrics.storageTotalGb, locale)} GB
                </p>
                <p className="mt-0.5 text-[10px] text-muted">
                  {localizeDigits(metrics.storageTotalGb - metrics.storageUsedGb, locale)} GB {t("free")}
                </p>
                <Progress value={metrics.storagePct} tone="violet" height="h-1" className="mt-1.5" />
              </div>
            </div>
            <button
              onClick={() => void run("syncDevices")}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line py-1.5 text-[10.5px] font-medium text-ink-soft transition hover:border-brand-200 hover:text-brand-600"
            >
              <Download size={11} /> {t("syncNow")}
            </button>
          </Card>
        </div>

        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11.5px] text-muted">
              <Folder size={13} className="text-brand-500" />
              <span className="font-medium text-ink">{folder === "All" ? t("navFiles") : folder}</span>
              <span className="text-faint">/ {localizeDigits(files.length, locale)} {t("filesCount")}</span>
            </div>
            <div className="ms-auto flex items-center gap-1.5">
              <div className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-canvas/60 px-2">
                <Search size={12} className="text-faint" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t("search")}
                  className="h-6 w-28 bg-transparent text-[11px] outline-none placeholder:text-faint"
                />
              </div>
              <IconButton label={t("sortBy")} className="size-8"><ArrowDownUp size={13} /></IconButton>
              <IconButton label="List view" className={cn("size-8", dense && "border-brand-200 bg-brand-50 text-brand-600")} onClick={() => setDense(true)}>
                <List size={13} />
              </IconButton>
              <IconButton label="Grid view" className={cn("size-8", !dense && "border-brand-200 bg-brand-50 text-brand-600")} onClick={() => setDense(false)}>
                <LayoutGrid size={13} />
              </IconButton>
            </div>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_86px_104px_52px] gap-2 border-b border-line bg-canvas/50 px-3.5 py-2 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-faint sm:grid-cols-[minmax(0,1fr)_110px_86px_110px_52px]">
            <span>{t("name")}</span>
            <span className="hidden sm:block">{t("folders")}</span>
            <span>{t("size")}</span>
            <span>{t("modified")}</span>
            <span />
          </div>

          {files.length === 0 ? (
            <EmptyState icon={<FilesIcon size={18} />} title={t("emptyFiles")} />
          ) : dense ? (
            <div className="divide-y divide-line-soft">
              {files.map((file) => {
                const Icon = FILE_ICONS[file.kind] ?? FileText;
                return (
                  <div key={file.id} className="group grid grid-cols-[minmax(0,1fr)_86px_104px_52px] items-center gap-2 px-3.5 py-2.5 transition hover:bg-canvas/60 sm:grid-cols-[minmax(0,1fr)_110px_86px_110px_52px]">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", FILE_TINTS[file.kind])}>
                        <Icon size={13} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[11.5px] font-medium text-ink">{file.name}</p>
                        <p className="truncate text-[9.5px] text-faint sm:hidden">{file.folder}</p>
                      </div>
                      {file.starred ? <Star size={11} className="shrink-0 fill-amber-400 text-amber-400" /> : null}
                    </div>
                    <span className="hidden truncate text-[10.5px] text-muted sm:block">{file.folder}</span>
                    <span className="text-[10.5px] tabular text-muted">
                      {localizeDigits(file.sizeMb >= 1024 ? (file.sizeMb / 1024).toFixed(1) : file.sizeMb, locale)}
                      {file.sizeMb >= 1024 ? " GB" : " MB"}
                    </span>
                    <span className="text-[10px] text-faint">{formatDate(file.updatedAt, locale)}</span>
                    <div className="flex items-center justify-end gap-0.5">
                      <button
                        onClick={() => void run("toggleStarFile", { id: file.id })}
                        aria-label={t("starred")}
                        className="grid size-6 place-items-center rounded-md text-faint transition hover:bg-amber-50 hover:text-amber-500"
                      >
                        <Star size={12} className={file.starred ? "fill-amber-400 text-amber-400" : ""} />
                      </button>
                      <button
                        onClick={() => void run("deleteFile", { id: file.id })}
                        aria-label={t("delete")}
                        className="grid size-6 place-items-center rounded-md text-faint opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 p-3.5 sm:grid-cols-3 lg:grid-cols-4">
              {files.map((file) => {
                const Icon = FILE_ICONS[file.kind] ?? FileText;
                return (
                  <div key={file.id} className="group rounded-xl border border-line bg-white p-2.5 transition hover:border-brand-200 hover:shadow-soft">
                    <div className="flex items-start justify-between">
                      <span className={cn("grid size-8 place-items-center rounded-lg", FILE_TINTS[file.kind])}>
                        <Icon size={15} />
                      </span>
                      <button
                        onClick={() => void run("toggleStarFile", { id: file.id })}
                        aria-label={t("starred")}
                        className="text-faint transition hover:text-amber-500"
                      >
                        <Star size={12} className={file.starred ? "fill-amber-400 text-amber-400" : ""} />
                      </button>
                    </div>
                    <p className="mt-2 truncate text-[11px] font-medium text-ink">{file.name}</p>
                    <p className="text-[9.5px] text-faint">
                      {file.folder} · {localizeDigits(file.sizeMb, locale)} MB
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-line px-3.5 py-2 text-[10px] text-faint">
            <span>{localizeDigits(files.length, locale)} {t("filesCount")} · {t("syncedJustNow")}</span>
            <span className="inline-flex items-center gap-1 text-mint-500"><Check size={11} /> ORBIT Cloud</span>
          </div>
        </Card>
      </div>

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal === "folder" ? t("newFolder") : t("upload")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>{t("cancel")}</Button>
            <Button onClick={() => void submit()} disabled={pending}>{t("save")}</Button>
          </>
        }
      >
        <Field label={modal === "folder" ? t("name") : t("name")}>
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={modal === "folder" ? "Research 2026" : "brand-refresh-v2.pdf"}
            className={inputClass}
          />
        </Field>
        <p className="rounded-xl bg-canvas/70 px-3 py-2 text-[10.5px] text-muted">
          {folder === "All" ? "Documents" : folder} · {t("syncAcrossDevices")}
        </p>
      </Modal>
    </div>
  );
}

/* ------------------------------ CALENDAR ------------------------------ */

export function CalendarModule() {
  const { workspace, t, locale, run, pending } = useOrbit();
  const mondayFirst = workspace.prefs.weekStart !== "sun";
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selected, setSelected] = useState(today.toDateString());
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({ title: "", time: "10:00", kind: "meeting", location: "" });

  const monthLabel = new Intl.DateTimeFormat(intlLocale(locale), { month: "long", year: "numeric" }).format(
    new Date(cursor.year, cursor.month, 1),
  );

  const weekdays = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short" });
    const start = mondayFirst ? new Date(2024, 0, 1) : new Date(2023, 11, 31);
    return Array.from({ length: 7 }, (_, index) =>
      formatter.format(new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)),
    );
  }, [locale, mondayFirst]);

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const startOffset = mondayFirst ? (first.getDay() + 6) % 7 : first.getDay();
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const list: Array<{ date: Date | null; key: string }> = [];
    for (let i = 0; i < startOffset; i += 1) list.push({ date: null, key: `blank-${i}` });
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(cursor.year, cursor.month, day);
      list.push({ date, key: date.toISOString() });
    }
    while (list.length % 7 !== 0) list.push({ date: null, key: `tail-${list.length}` });
    return list;
  }, [cursor, mondayFirst]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, typeof workspace.events>();
    workspace.events.forEach((event) => {
      const key = new Date(event.startsAt).toDateString();
      map.set(key, [...(map.get(key) ?? []), event]);
    });
    return map;
  }, [workspace.events]);

  const selectedEvents = eventsByDay.get(selected) ?? [];
  const agenda = selectedEvents.length ? selectedEvents : upcomingEvents(workspace, 4);
  const selectedDate = new Date(selected);

  const shift = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const createEvent = async () => {
    if (!draft.title.trim()) return;
    const date = new Date(selectedDate);
    const [hours, minutes] = draft.time.split(":").map(Number);
    date.setHours(hours || 10, minutes || 0, 0, 0);
    await run("addEvent", {
      title: draft.title,
      kind: draft.kind,
      startsAt: date.toISOString(),
      location: draft.location,
    });
    setDraft({ title: "", time: "10:00", kind: "meeting", location: "" });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <ModuleHeader title={t("navCalendar")} subtitle={t("calendarSubtitle")}>
        <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1">
          <IconButton label="Previous" className="size-7 border-0" onClick={() => shift(-1)}>
            <ChevronLeft size={14} className="rtl:rotate-180" />
          </IconButton>
          <span className="min-w-[118px] text-center text-[11.5px] font-medium capitalize text-ink">{monthLabel}</span>
          <IconButton label="Next" className="size-7 border-0" onClick={() => shift(1)}>
            <ChevronRight size={14} className="rtl:rotate-180" />
          </IconButton>
        </div>
        <Button variant="secondary" size="sm" onClick={() => { setCursor({ year: today.getFullYear(), month: today.getMonth() }); setSelected(today.toDateString()); }}>
          {t("today")}
        </Button>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <CalendarPlus size={13} /> {t("addEvent")}
        </Button>
      </ModuleHeader>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-3.5 sm:p-4">
          <div className="grid grid-cols-7 gap-1">
            {weekdays.map((day) => (
              <div key={day} className="pb-1.5 text-center text-[9.5px] font-semibold uppercase tracking-[0.08em] text-faint">
                {day}
              </div>
            ))}
            {cells.map((cell) => {
              if (!cell.date) return <div key={cell.key} className="min-h-[62px] rounded-xl bg-canvas/30" />;
              const key = cell.date.toDateString();
              const dayEvents = eventsByDay.get(key) ?? [];
              const isToday = key === today.toDateString();
              const isSelected = key === selected;
              return (
                <button
                  key={cell.key}
                  onClick={() => setSelected(key)}
                  className={cn(
                    "group flex min-h-[62px] flex-col items-start gap-1 rounded-xl border p-1.5 text-start transition sm:min-h-[74px]",
                    isSelected
                      ? "border-brand-300 bg-brand-50/70 shadow-[0_0_0_3px_rgba(59,109,246,0.08)]"
                      : "border-line-soft bg-white hover:border-brand-200 hover:bg-canvas/60",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-5 place-items-center rounded-full text-[10.5px] tabular",
                      isToday ? "bg-navy-900 font-semibold text-white" : isSelected ? "font-semibold text-brand-600" : "text-ink-soft",
                    )}
                  >
                    {localizeDigits(cell.date.getDate(), locale)}
                  </span>
                  <div className="w-full space-y-0.5">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={cn(
                          "truncate rounded px-1 py-0.5 text-[8.5px] font-medium",
                          event.type === "task"
                            ? "bg-mint-50 text-mint-500"
                            : event.kind === "focus"
                              ? "bg-violet-50 text-violet-600"
                              : "bg-brand-50 text-brand-600",
                        )}
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 ? (
                      <span className="px-1 text-[8px] text-faint">+{localizeDigits(dayEvents.length - 2, locale)}</span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <SectionTitle
              title={t("agenda")}
              subtitle={formatDate(selectedDate.toISOString(), locale, { weekday: "long", month: "long", day: "numeric" })}
              icon={<CalendarDays size={14} />}
              action={<Pill tone="blue">{localizeDigits(selectedEvents.length, locale)}</Pill>}
            />
            <div className="mt-3 space-y-2">
              {agenda.length === 0 ? (
                <EmptyState title={t("noEvents")} icon={<CalendarDays size={16} />} />
              ) : (
                agenda.map((event) => (
                  <div key={event.id} className="flex items-start gap-2.5 rounded-xl border border-line bg-white p-2.5">
                    <div className="w-11 shrink-0 text-center">
                      <p className="text-[11px] font-semibold tabular text-ink">{formatTime(event.startsAt, locale)}</p>
                      <p className="text-[8.5px] uppercase text-faint">{formatDate(event.startsAt, locale, { month: "short", day: "numeric" })}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-medium text-ink">{event.title}</p>
                      {event.location ? (
                        <p className="mt-0.5 inline-flex items-center gap-1 truncate text-[9.5px] text-muted">
                          <MapPin size={9} /> {event.location}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[9.5px] text-faint">{t(event.kind === "focus" ? "focusTime" : event.kind === "travel" ? "travel" : event.kind === "personal" ? "personal" : "meeting")}</p>
                      )}
                    </div>
                    <button
                      onClick={() => void run("deleteEvent", { id: event.id })}
                      aria-label={t("delete")}
                      className="grid size-6 shrink-0 place-items-center rounded-md text-faint transition hover:bg-rose-50 hover:text-rose-500"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle title={t("tasksLabel")} icon={<Check size={14} />} />
            <div className="mt-2.5 space-y-1.5">
              {workspace.events.filter((event) => event.type === "task").slice(0, 4).map((task) => (
                <button
                  key={task.id}
                  onClick={() => void run("toggleTask", { id: task.id })}
                  className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-start transition hover:bg-canvas"
                >
                  <span className={cn("grid size-4 shrink-0 place-items-center rounded-[5px] border", task.done ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-white text-transparent")}>
                    <Check size={9} strokeWidth={3} />
                  </span>
                  <span className={cn("flex-1 truncate text-[11px]", task.done ? "text-faint line-through" : "text-ink")}>{task.title}</span>
                  <span className="text-[9px] text-faint">{formatDate(task.startsAt, locale)}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t("addEvent")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>{t("cancel")}</Button>
            <Button onClick={() => void createEvent()} disabled={pending}>{t("save")}</Button>
          </>
        }
      >
        <Field label={t("eventTitlePlaceholder")}>
          <input autoFocus value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className={inputClass} placeholder={t("eventTitlePlaceholder")} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t("today")}>
            <input type="time" value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} className={inputClass} />
          </Field>
          <Field label={t("category")}>
            <select value={draft.kind} onChange={(event) => setDraft({ ...draft, kind: event.target.value })} className={inputClass}>
              <option value="meeting">{t("meeting")}</option>
              <option value="focus">{t("focusTime")}</option>
              <option value="personal">{t("personal")}</option>
              <option value="travel">{t("travel")}</option>
            </select>
          </Field>
        </div>
        <Field label={t("eventLocationPlaceholder")}>
          <input value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} className={inputClass} placeholder={t("eventLocationPlaceholder")} />
        </Field>
      </Modal>
    </div>
  );
}

/* ------------------------------- FINANCE ------------------------------- */

const CATEGORIES = ["Housing", "Software", "Dining", "Groceries", "Transport", "Electronics", "Learning", "Health", "Travel", "Salary", "Freelance"];

export function FinanceModule() {
  const { workspace, t, locale, metrics, run, pending } = useOrbit();
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({ title: "", amount: "", category: "Software", direction: "out" });

  const submit = async () => {
    if (!draft.title.trim() || !Number(draft.amount)) return;
    await run("addTransaction", {
      title: draft.title,
      amount: Number(draft.amount),
      category: draft.category,
      direction: draft.direction,
    });
    setDraft({ title: "", amount: "", category: "Software", direction: "out" });
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <ModuleHeader title={t("navFinance")} subtitle={t("financeSubtitle")}>
        <Pill tone="neutral">{t("last6Months")}</Pill>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus size={13} /> {t("addTransaction")}
        </Button>
      </ModuleHeader>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: t("balance"), value: metrics.incomeThisMonth - metrics.spentThisMonth, icon: Wallet, tint: "bg-brand-50 text-brand-600", delta: null },
          { label: t("income"), value: metrics.incomeThisMonth, icon: TrendingUp, tint: "bg-mint-50 text-mint-500", delta: "+12%" },
          { label: t("expenses"), value: metrics.spentThisMonth, icon: TrendingDown, tint: "bg-rose-50 text-rose-500", delta: `${metrics.spentDelta > 0 ? "+" : ""}${metrics.spentDelta}%` },
          { label: t("budget"), value: metrics.monthlyBudget * 100, icon: CalendarDays, tint: "bg-violet-50 text-violet-600", delta: `${metrics.budgetUsed}%` },
        ].map((item) => (
          <Card key={item.label} className="p-3.5">
            <div className="flex items-start justify-between">
              <span className={cn("grid size-8 place-items-center rounded-[10px]", item.tint)}>
                <item.icon size={15} />
              </span>
              {item.delta ? <Pill tone={item.label === t("expenses") ? "rose" : "mint"}>{item.delta}</Pill> : <Pill tone="blue">{t("thisMonth")}</Pill>}
            </div>
            <p className="mt-2.5 text-[10px] uppercase tracking-[0.1em] text-faint">{item.label}</p>
            <p className="mt-0.5 text-[17px] font-semibold tabular text-ink">{formatMoney(item.value, locale)}</p>
            <Progress
              value={item.label === t("budget") ? metrics.budgetUsed : Math.min(100, Math.round((item.value / Math.max(1, metrics.incomeThisMonth)) * 100))}
              tone={item.label === t("expenses") ? "amber" : item.label === t("income") ? "mint" : "blue"}
              height="h-1"
              className="mt-2"
            />
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-4 lg:p-5">
          <SectionTitle
            title={t("financialOverview")}
            subtitle={`${t("income")} ${formatMoney(metrics.incomeThisMonth, locale)} · ${t("expenses")} ${formatMoney(metrics.spentThisMonth, locale)}`}
            action={<Pill tone="violet">{t("last6Months")}</Pill>}
          />
          <div className="mt-4">
            <AreaChart
              data={metrics.series.map((point) => ({ label: point.label, income: point.income, spend: point.spend }))}
              locale={locale}
              formatValue={(value) => formatMoney(value * 100, locale, true)}
              height={210}
            />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {[
              { label: t("income"), value: metrics.incomeThisMonth, tone: "text-mint-500", bg: "bg-mint-50" },
              { label: t("expenses"), value: metrics.spentThisMonth, tone: "text-rose-500", bg: "bg-rose-50" },
              { label: t("balance"), value: metrics.incomeThisMonth - metrics.spentThisMonth, tone: "text-brand-600", bg: "bg-brand-50" },
            ].map((item) => (
              <div key={item.label} className={cn("rounded-xl px-3 py-2.5", item.bg)}>
                <p className="text-[10px] uppercase tracking-[0.1em] text-muted">{item.label}</p>
                <p className={cn("mt-0.5 text-[14px] font-semibold tabular", item.tone)}>{formatMoney(item.value, locale)}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <SectionTitle title={t("spendingByCategory")} subtitle={t("thisMonth")} icon={<Wallet size={14} />} />
          <div className="mt-4 space-y-2.5">
            {metrics.categories.map((category) => (
              <div key={category.name}>
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-ink-soft">{category.name}</span>
                  <span className="tabular text-muted">{formatMoney(Math.round(category.value * 100), locale)}</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-line-soft">
                  <div className="h-full rounded-full" style={{ width: `${category.share}%`, background: category.color }} />
                </div>
              </div>
            ))}
            {metrics.categories.length === 0 ? <p className="py-4 text-center text-[11px] text-muted">{t("noTransactions")}</p> : null}
          </div>
          <div className="mt-4 rounded-xl border border-line bg-canvas/60 p-2.5">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-muted">{t("budget")}</span>
              <span className="font-medium tabular text-ink">{formatMoney(metrics.monthlyBudget * 100, locale)}</span>
            </div>
            <Progress value={metrics.budgetUsed} tone={metrics.budgetUsed > 85 ? "amber" : "blue"} className="mt-1.5" />
            <p className="mt-1.5 text-[9.5px] text-faint">
              {localizeDigits(metrics.budgetUsed, locale)}% {t("ofBudget")}
            </p>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h3 className="text-[13px] font-semibold text-ink">{t("transactions")}</h3>
          <span className="text-[10px] text-faint">{localizeDigits(workspace.transactions.length, locale)} {t("results")}</span>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_84px_96px_36px] gap-2 border-b border-line bg-canvas/50 px-4 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-faint sm:grid-cols-[minmax(0,1fr)_130px_100px_110px_36px]">
          <span>{t("description")}</span>
          <span className="hidden sm:block">{t("category")}</span>
          <span>{t("amount")}</span>
          <span className="hidden sm:block">{t("today")}</span>
          <span />
        </div>
        <div className="thin-scroll max-h-[366px] divide-y divide-line-soft overflow-y-auto">
          {workspace.transactions.slice(0, 14).map((tx) => (
            <div key={tx.id} className="group grid grid-cols-[minmax(0,1fr)_84px_96px_36px] items-center gap-2 px-4 py-2 transition hover:bg-canvas/50 sm:grid-cols-[minmax(0,1fr)_130px_100px_110px_36px]">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", tx.direction === "in" ? "bg-mint-50 text-mint-500" : "bg-canvas text-muted")}>
                  {tx.direction === "in" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] font-medium text-ink">{tx.title}</p>
                  <p className="truncate text-[9.5px] text-faint sm:hidden">{tx.category}</p>
                </div>
              </div>
              <span className="hidden sm:block"><Pill tone={tx.direction === "in" ? "mint" : "neutral"}>{tx.category}</Pill></span>
              <span className={cn("text-[11px] font-semibold tabular", tx.direction === "in" ? "text-mint-500" : "text-ink")}>
                {tx.direction === "in" ? "+" : "−"}{formatMoney(tx.amountCents, locale)}
              </span>
              <span className="hidden text-[9.5px] text-faint sm:block">{formatDate(tx.occurredAt, locale, { month: "short", day: "numeric" })}</span>
              <button
                onClick={() => void run("deleteTransaction", { id: tx.id })}
                aria-label={t("delete")}
                className="grid size-6 place-items-center rounded-md text-faint opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t("addTransaction")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>{t("cancel")}</Button>
            <Button onClick={() => void submit()} disabled={pending}>{t("save")}</Button>
          </>
        }
      >
        <Field label={t("description")}>
          <input autoFocus value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className={inputClass} placeholder={t("description")} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={`${t("amount")} (USD)`}>
            <input type="number" min="0" step="0.01" value={draft.amount} onChange={(event) => setDraft({ ...draft, amount: event.target.value })} className={inputClass} placeholder="0.00" />
          </Field>
          <Field label={t("transactionType")}>
            <select value={draft.direction} onChange={(event) => setDraft({ ...draft, direction: event.target.value })} className={inputClass}>
              <option value="out">{t("outflow")}</option>
              <option value="in">{t("inflow")}</option>
            </select>
          </Field>
        </div>
        <Field label={t("category")}>
          <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} className={inputClass}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </Field>
      </Modal>
    </div>
  );
}

export type { Note };
