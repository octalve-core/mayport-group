import { createHash, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
export function requestIp(request: NextRequest) {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
export function privateHash(value: string) {
  const pepper = process.env.LOG_HASH_SECRET || process.env.AUTH_SECRET;
  if (!pepper) throw new Error("LOG_HASH_SECRET or AUTH_SECRET is required");
  return createHash("sha256").update(`${pepper}:${value}`).digest("hex");
}
export function createReference(prefix = "MP") {
  return `${prefix}-${new Date().getUTCFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
}
export function originAllowed(request: NextRequest) {
  const expected = process.env.APP_URL || process.env.NEXT_PUBLIC_SITE_URL;
  const origin = request.headers.get("origin");
  if (!expected || !origin) return process.env.NODE_ENV !== "production";
  try {
    return new URL(origin).origin === new URL(expected).origin;
  } catch {
    return false;
  }
}
export async function verifyTurnstile(token: string | undefined, ip: string) {
  if (
    process.env.NODE_ENV !== "production" &&
    !process.env.TURNSTILE_SECRET_KEY
  )
    return true;
  if (!token || !process.env.TURNSTILE_SECRET_KEY) return false;
  const body = new FormData();
  body.set("secret", process.env.TURNSTILE_SECRET_KEY);
  body.set("response", token);
  if (ip !== "unknown") body.set("remoteip", ip);
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    { method: "POST", body, cache: "no-store" },
  );
  if (!response.ok) return false;
  const result = (await response.json()) as { success?: boolean };
  return result.success === true;
}
