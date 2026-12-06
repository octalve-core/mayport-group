import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export type AppRole =
  | "super_admin"
  | "corporate_admin"
  | "editor"
  | "approver"
  | "hr_admin"
  | "hse_officer"
  | "operations_editor"
  | "enquiry_officer"
  | "staff"
  | "auditor";
type Claims = { sub: string; name: string; role: AppRole; exp: number };
const enc = new TextEncoder();
function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32)
    throw new Error("AUTH_SECRET must contain at least 32 characters");
  return value;
}
function b64(bytes: Uint8Array) {
  return Buffer.from(bytes).toString("base64url");
}
async function key() {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}
export async function createSessionToken(claims: Omit<Claims, "exp">) {
  const payload = b64(
    enc.encode(
      JSON.stringify({ ...claims, exp: Date.now() + 8 * 60 * 60 * 1000 }),
    ),
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    await key(),
    enc.encode(payload),
  );
  return `${payload}.${b64(new Uint8Array(sig))}`;
}
export async function verifySessionToken(
  token?: string,
): Promise<Claims | null> {
  try {
    if (!token) return null;
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const ok = await crypto.subtle.verify(
      "HMAC",
      await key(),
      Buffer.from(signature, "base64url"),
      enc.encode(payload),
    );
    if (!ok) return null;
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString(),
    ) as Claims;
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}
export async function getSession() {
  return verifySessionToken((await cookies()).get("mayport_session")?.value);
}
export async function requireRole(allowed: AppRole[]) {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if (!allowed.includes(session.role)) redirect("/portal");
  return session;
}
export async function getApiSession(allowed: AppRole[]) {
  const session = await getSession();
  return session && allowed.includes(session.role) ? session : null;
}
