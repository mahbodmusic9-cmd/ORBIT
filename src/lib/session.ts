import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type UserRow } from "@/db/schema";
import { ensureSeed, hashPassword } from "./seed";

export const SESSION_COOKIE = "orbit_session";

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .limit(1);
  return rows[0] ?? null;
}

export async function resolveUser(): Promise<{ row: UserRow; hasSession: boolean }> {
  const demoId = await ensureSeed();
  const sessionId = await getSessionUserId();

  if (sessionId && /^[0-9a-f-]{36}$/i.test(sessionId)) {
    const rows = await db.select().from(users).where(eq(users.id, sessionId)).limit(1);
    if (rows[0]) return { row: rows[0], hasSession: true };
  }

  const rows = await db.select().from(users).where(eq(users.id, demoId)).limit(1);
  if (rows[0]) return { row: rows[0], hasSession: false };

  const fallback = await db.select().from(users).limit(1);
  return { row: fallback[0], hasSession: false };
}

export function verifyPassword(password: string, stored: string) {
  return hashPassword(password) === stored;
}

export { hashPassword };
