import { randomInt, randomUUID } from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { activities, pairings, transfers } from "@/db/schema";
import { getWorkspaceForRequest } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { userId } = await getWorkspaceForRequest();
    const [pairingRows, transferRows] = await Promise.all([
      db.select().from(pairings).where(eq(pairings.userId, userId)).orderBy(desc(pairings.createdAt)).limit(12),
      db.select().from(transfers).where(eq(transfers.userId, userId)).orderBy(desc(transfers.createdAt)).limit(40),
    ]);
    return Response.json({ ok: true, pairings: pairingRows, transfers: transferRows });
  } catch (error) {
    console.error("connect list failed", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      op?: string;
      code?: string;
      deviceName?: string;
      platform?: string;
      kind?: string;
      content?: string;
      fromDevice?: string;
      toDevice?: string;
      sizeBytes?: number;
    };
    const { userId } = await getWorkspaceForRequest();

    if (body.op === "pair") {
      const code = String(randomInt(100000, 999999));
      const deviceName = (body.deviceName ?? "New device").slice(0, 60);
      await db.insert(pairings).values({
        userId,
        code,
        deviceName,
        platform: body.platform === "android" ? "android" : "windows",
      });
      await db.insert(activities).values({
        userId,
        title: `Generated pairing code for ${deviceName}`,
        kind: "device",
      });
      return Response.json({ ok: true, code });
    }

    if (body.op === "claim") {
      const code = (body.code ?? "").trim();
      if (!/^\d{6}$/.test(code)) {
        return Response.json({ ok: false, error: "invalid_code" }, { status: 400 });
      }
      const rows = await db
        .select()
        .from(pairings)
        .where(and(eq(pairings.userId, userId), eq(pairings.code, code), isNull(pairings.claimedAt)))
        .limit(1);
      if (!rows[0]) return Response.json({ ok: false, error: "code_not_found" }, { status: 404 });
      await db
        .update(pairings)
        .set({ claimedAt: new Date() })
        .where(eq(pairings.id, rows[0].id));
      await db.insert(activities).values({
        userId,
        title: `Paired ${rows[0].deviceName} over encrypted local channel`,
        kind: "device",
      });
      return Response.json({ ok: true, deviceName: rows[0].deviceName });
    }

    if (body.op === "send") {
      const content = (body.content ?? "").slice(0, 20000);
      if (!content.trim()) return Response.json({ ok: false, error: "empty" }, { status: 400 });
      await db.insert(transfers).values({
        userId,
        kind: ["text", "link", "file", "clipboard"].includes(body.kind ?? "") ? (body.kind as string) : "text",
        content,
        fromDevice: (body.fromDevice ?? "Windows").slice(0, 60),
        toDevice: (body.toDevice ?? "Android").slice(0, 60),
        sizeBytes: body.sizeBytes ?? Buffer.byteLength(content, "utf8"),
      });
      await db.insert(activities).values({
        userId,
        title: `Sent ${body.kind ?? "text"} from ${body.fromDevice ?? "Windows"} to ${body.toDevice ?? "Android"}`,
        kind: "device",
      });
      return Response.json({ ok: true });
    }

    if (body.op === "remove") {
      const code = body.code ?? "";
      await db
        .delete(pairings)
        .where(and(eq(pairings.userId, userId), eq(pairings.code, code)));
      return Response.json({ ok: true });
    }

    return Response.json({ ok: false, error: "unknown_op" }, { status: 400 });
  } catch (error) {
    console.error("connect failed", error);
    return Response.json({ ok: false, error: "connect_failed" }, { status: 500 });
  }
}
