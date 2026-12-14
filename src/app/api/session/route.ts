import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { aiMessages, settings, users } from "@/db/schema";
import { ensureSeed, hashPassword } from "@/lib/seed";
import { findUserByEmail, SESSION_COOKIE, verifyPassword } from "@/lib/session";
import { DEMO_EMAIL } from "@/lib/types";

export const dynamic = "force-dynamic";

const THIRTY_DAYS = 60 * 60 * 24 * 30;

function withSession(body: Record<string, unknown>, userId: string) {
  const response = NextResponse.json({ ok: true, ...body });
  response.cookies.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
  return response;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      mode?: string;
      email?: string;
      password?: string;
      name?: string;
    };
    const mode = body.mode ?? "login";

    if (mode === "logout") {
      const response = NextResponse.json({ ok: true });
      response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
      return response;
    }

    if (mode === "demo") {
      const demoId = await ensureSeed();
      return withSession({ demo: true }, demoId);
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (mode === "register") {
      if (!email || password.length < 6) {
        return NextResponse.json(
          { ok: false, error: "Enter an email and a password of at least 6 characters." },
          { status: 400 },
        );
      }
      const existing = await findUserByEmail(email);
      if (existing) {
        return NextResponse.json(
          { ok: false, error: "An ORBIT account already uses that email." },
          { status: 409 },
        );
      }
      const name = (body.name ?? "").trim() || email.split("@")[0];
      const userId = randomUUID();
      await db.insert(users).values({
        id: userId,
        name,
        email,
        passwordHash: hashPassword(password),
        locale: "fa",
        storageUsedGb: 2,
        storageTotalGb: 256,
      });
      await db.insert(settings).values({
        userId,
        calendarSystem: "jalali",
        currency: "toman",
        city: "tehran",
        widgets: JSON.stringify(["clock", "market", "weather", "tasks", "pet", "storage"]),
        favorites: JSON.stringify(["fx:usd", "metal:gold18", "crypto:bitcoin"]),
      });
      await db.insert(aiMessages).values({
        userId,
        role: "assistant",
        content:
          "Welcome to ORBIT. This is your command center — I can help you plan the day, summarize notes, find files and keep every device in sync. What would you like to start with?",
      });
      return withSession({ userId, registered: true }, userId);
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 401 });
    }
    return withSession({ userId: user.id }, user.id);
  } catch (error) {
    console.error("orbit session failed", error);
    return NextResponse.json({ ok: false, error: "Session failed" }, { status: 500 });
  }
}

export async function GET() {
  await ensureSeed();
  const demo = await findUserByEmail(DEMO_EMAIL);
  return NextResponse.json({ demoEmail: DEMO_EMAIL, demoExists: Boolean(demo) });
}
