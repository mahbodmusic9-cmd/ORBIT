import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activities, events, files, notes, transactions } from "@/db/schema";
import { getWorkspaceForRequest } from "@/lib/data";

export const dynamic = "force-dynamic";

export type TimelineEntry = {
  id: string;
  kind: string;
  title: string;
  detail: string;
  at: string;
  module: string;
};

const MODULES = ["all", "notes", "tasks", "files", "finance", "market", "pets", "goals", "devices", "vault", "radar", "ai", "calendar"];

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const filter = url.searchParams.get("module") ?? "all";
    const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
    const { userId } = await getWorkspaceForRequest();

    const [activityRows, noteRows, eventRows, fileRows, txRows] = await Promise.all([
      db.select().from(activities).where(eq(activities.userId, userId)).orderBy(desc(activities.createdAt)).limit(120),
      db.select().from(notes).where(eq(notes.userId, userId)).orderBy(desc(notes.createdAt)).limit(40),
      db.select().from(events).where(eq(events.userId, userId)).orderBy(desc(events.startsAt)).limit(40),
      db.select().from(files).where(eq(files.userId, userId)).orderBy(desc(files.updatedAt)).limit(30),
      db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.occurredAt)).limit(30),
    ]);

    const entries: TimelineEntry[] = [
      ...activityRows.map((row) => ({
        id: `activity-${row.id}`,
        kind: row.kind,
        title: row.title,
        detail: row.kind,
        at: row.createdAt.toISOString(),
        module:
          row.kind === "pet"
            ? "pets"
            : row.kind === "sync" || row.kind === "device"
              ? "devices"
              : row.kind === "vault"
                ? "vault"
                : row.kind === "radar"
                  ? "radar"
                  : row.kind === "finance"
                    ? "finance"
                    : row.kind === "file"
                      ? "files"
                      : row.kind === "note"
                        ? "notes"
                        : row.kind === "task"
                          ? "tasks"
                          : row.kind === "ai"
                            ? "ai"
                            : row.kind === "market"
                              ? "market"
                              : row.kind === "goal"
                                ? "goals"
                                : "calendar",
      })),
      ...noteRows.map((row) => ({
        id: `note-${row.id}`,
        kind: "note",
        title: `Note created · ${row.title}`,
        detail: row.tag,
        at: row.createdAt.toISOString(),
        module: "notes",
      })),
      ...eventRows.filter((row) => row.done).map((row) => ({
        id: `event-${row.id}`,
        kind: "task",
        title: `Completed · ${row.title}`,
        detail: row.kind,
        at: row.startsAt.toISOString(),
        module: "tasks",
      })),
      ...fileRows.map((row) => ({
        id: `file-${row.id}`,
        kind: "file",
        title: `${row.kind === "folder" ? "Folder" : "File"} · ${row.name}`,
        detail: `${row.folder} · ${row.sizeMb} MB`,
        at: row.updatedAt.toISOString(),
        module: "files",
      })),
      ...txRows.map((row) => ({
        id: `tx-${row.id}`,
        kind: "finance",
        title: `${row.direction === "in" ? "Income" : "Expense"} · ${row.title}`,
        detail: `${row.category} · ${(row.amountCents / 100).toLocaleString("en-US")} USD`,
        at: row.occurredAt.toISOString(),
        module: "finance",
      })),
    ]
      .filter((entry) => (filter === "all" ? true : entry.module === filter))
      .filter((entry) =>
        q ? `${entry.title} ${entry.detail}`.toLowerCase().includes(q) : true,
      )
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 120);

    return Response.json({ ok: true, entries, modules: MODULES, transparent: "All entries originate from your own stored data." });
  } catch (error) {
    console.error("timeline failed", error);
    return Response.json({ ok: false, entries: [] }, { status: 500 });
  }
}
