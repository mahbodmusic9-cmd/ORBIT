import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activities, vaultItems } from "@/db/schema";
import { getWorkspaceForRequest } from "@/lib/data";
import { openVaultItem, sealVaultItem } from "@/lib/vault";

export const dynamic = "force-dynamic";

const MIN_PASSWORD = 8;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      op?: string;
      id?: string;
      name?: string;
      category?: string;
      content?: string;
      hint?: string;
      password?: string;
    };
    const { userId } = await getWorkspaceForRequest();
    const password = body.password ?? "";

    if (body.op === "add") {
      if (password.length < MIN_PASSWORD) {
        return Response.json({ ok: false, error: "password_too_short" }, { status: 400 });
      }
      if (!body.name?.trim() || !body.content?.trim()) {
        return Response.json({ ok: false, error: "missing_fields" }, { status: 400 });
      }
      const sealed = sealVaultItem(body.content, password);
      const id = randomUUID();
      await db.insert(vaultItems).values({
        id,
        userId,
        name: body.name.trim().slice(0, 120),
        category: body.category ?? "document",
        hint: (body.hint ?? "").slice(0, 120),
        ciphertext: sealed.ciphertext,
        iv: sealed.iv,
        salt: sealed.salt,
        sizeBytes: sealed.sizeBytes,
      });
      await db.insert(activities).values({
        userId,
        title: `Vault item sealed “${body.name.trim().slice(0, 60)}”`,
        kind: "vault",
      });
      return Response.json({ ok: true, id });
    }

    if (body.op === "open") {
      if (!body.id) return Response.json({ ok: false, error: "missing_id" }, { status: 400 });
      const rows = await db
        .select()
        .from(vaultItems)
        .where(and(eq(vaultItems.id, body.id), eq(vaultItems.userId, userId)))
        .limit(1);
      const item = rows[0];
      if (!item) return Response.json({ ok: false, error: "not_found" }, { status: 404 });
      const plain = openVaultItem(item, password);
      if (plain == null) {
        return Response.json({ ok: false, error: "bad_password" }, { status: 401 });
      }
      return Response.json({ ok: true, content: plain, name: item.name, category: item.category });
    }

    if (body.op === "delete") {
      if (!body.id) return Response.json({ ok: false, error: "missing_id" }, { status: 400 });
      await db
        .delete(vaultItems)
        .where(and(eq(vaultItems.id, body.id), eq(vaultItems.userId, userId)));
      return Response.json({ ok: true });
    }

    if (body.op === "export") {
      if (!body.id) return Response.json({ ok: false, error: "missing_id" }, { status: 400 });
      const rows = await db
        .select()
        .from(vaultItems)
        .where(and(eq(vaultItems.id, body.id), eq(vaultItems.userId, userId)))
        .limit(1);
      const item = rows[0];
      if (!item) return Response.json({ ok: false, error: "not_found" }, { status: 404 });
      const plain = openVaultItem(item, password);
      if (plain == null) return Response.json({ ok: false, error: "bad_password" }, { status: 401 });
      return new Response(plain, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(item.name)}.txt"`,
        },
      });
    }

    return Response.json({ ok: false, error: "unknown_op" }, { status: 400 });
  } catch (error) {
    console.error("vault failed", error);
    return Response.json({ ok: false, error: "vault_failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { userId } = await getWorkspaceForRequest();
    const rows = await db
      .select({
        id: vaultItems.id,
        name: vaultItems.name,
        category: vaultItems.category,
        hint: vaultItems.hint,
        sizeBytes: vaultItems.sizeBytes,
        createdAt: vaultItems.createdAt,
      })
      .from(vaultItems)
      .where(eq(vaultItems.userId, userId))
      .orderBy(desc(vaultItems.createdAt));
    return Response.json({
      ok: true,
      items: rows,
      encryption: "AES-256-GCM · scrypt key derivation · password never stored",
    });
  } catch (error) {
    console.error("vault list failed", error);
    return Response.json({ ok: false, error: "vault_failed" }, { status: 500 });
  }
}
