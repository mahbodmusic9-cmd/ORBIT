import { ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { events, files, notes } from "@/db/schema";
import { resolveUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();

  if (query.length < 2) {
    return Response.json({ ok: true, notes: [], files: [], events: [] });
  }

  try {
    const { row } = await resolveUser();
    const userId = row.id;
    const like = `%${query}%`;

    const [noteRows, fileRows, eventRows] = await Promise.all([
      db
        .select()
        .from(notes)
        .where(or(ilike(notes.title, like), ilike(notes.body, like), ilike(notes.tag, like)))
        .limit(6),
      db
        .select()
        .from(files)
        .where(or(ilike(files.name, like), ilike(files.folder, like)))
        .limit(6),
      db
        .select()
        .from(events)
        .where(or(ilike(events.title, like), ilike(events.kind, like)))
        .limit(6),
    ]);

    return Response.json({
      ok: true,
      notes: noteRows
        .filter((n) => n.userId === userId)
        .map((n) => ({ id: n.id, title: n.title, body: n.body, tag: n.tag })),
      files: fileRows
        .filter((f) => f.userId === userId)
        .map((f) => ({ id: f.id, name: f.name, folder: f.folder, kind: f.kind })),
      events: eventRows
        .filter((e) => e.userId === userId)
        .map((e) => ({
          id: e.id,
          title: e.title,
          startsAt: e.startsAt.toISOString(),
          kind: e.kind,
          type: e.type,
        })),
    });
  } catch (error) {
    console.error("orbit search failed", error);
    return Response.json({ ok: false, notes: [], files: [], events: [] }, { status: 500 });
  }
}
