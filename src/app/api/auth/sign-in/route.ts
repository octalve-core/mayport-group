import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { createSessionToken } from "../../../lib/auth/session";
import { verifyPassword } from "../../../lib/auth/password";
import { getDatabase } from "@/src/lib/database/client";
import { auditLogs, users } from "@/src/lib/database/schema";
import { signInSchema } from "@/src/lib/validation/auth";
import {
  originAllowed,
  privateHash,
  requestIp,
  verifyTurnstile,
} from "@/src/lib/security/request";
import type { AppRole } from "../../../lib/auth/session";
const attempts = new Map<string, { count: number; reset: number }>();
export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID();
  if (!originAllowed(request))
    return NextResponse.json(
      { message: "Unable to sign in.", requestId },
      { status: 403 },
    );
  const ip = requestIp(request),
    key = privateHash(ip),
    now = Date.now(),
    record = attempts.get(key);
  if (record && record.reset > now && record.count >= 5)
    return NextResponse.json(
      { message: "Too many attempts. Try again later.", requestId },
      { status: 429 },
    );
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Unable to sign in.", requestId },
      { status: 400 },
    );
  }
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success)
    return NextResponse.json(
      { message: "Invalid credentials.", requestId },
      { status: 401 },
    );
  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip)))
    return NextResponse.json(
      { message: "Security verification failed.", requestId },
      { status: 422 },
    );
  let identity: {
    id?: string;
    email: string;
    name: string;
    role: AppRole;
  } | null = null;
  try {
    if (process.env.DATABASE_URL) {
      const [user] = await getDatabase()
        .select({
          id: users.id,
          email: users.email,
          name: users.name,
          role: users.role,
          passwordHash: users.passwordHash,
          active: users.active,
        })
        .from(users)
        .where(eq(users.email, parsed.data.email))
        .limit(1);
      if (
        user?.active &&
        (await verifyPassword(parsed.data.password, user.passwordHash))
      )
        identity = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role as AppRole,
        };
    } else {
      const expected = process.env.MAYPORT_ADMIN_EMAIL,
        hash = process.env.MAYPORT_ADMIN_PASSWORD_HASH;
      if (
        expected &&
        hash &&
        parsed.data.email === expected.toLowerCase() &&
        (await verifyPassword(parsed.data.password, hash))
      )
        identity = {
          email: parsed.data.email,
          name: "Mayport Administrator",
          role: "super_admin",
        };
    }
  } catch (error) {
    console.error("Authentication service failure", {
      requestId,
      error: error instanceof Error ? error.name : "UnknownError",
    });
  }
  if (!identity) {
    attempts.set(key, {
      count: record && record.reset > now ? record.count + 1 : 1,
      reset: now + 15 * 60 * 1000,
    });
    return NextResponse.json(
      { message: "Invalid credentials.", requestId },
      { status: 401 },
    );
  }
  attempts.delete(key);
  const token = await createSessionToken({
    sub: identity.email,
    name: identity.name,
    role: identity.role,
  });
  if (identity.id && process.env.DATABASE_URL)
    await getDatabase()
      .insert(auditLogs)
      .values({
        actorId: identity.id,
        action: "auth.sign_in",
        entity: "session",
        requestId,
        metadata: { ipHash: key },
      });
  const response = NextResponse.json({ ok: true, requestId });
  response.cookies.set("mayport_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 8 * 60 * 60,
    priority: "high",
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
