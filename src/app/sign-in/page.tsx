"use client";
import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Turnstile } from "@/src/components/security/turnstile";
export default function SignIn() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget),
      r = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: f.get("email"),
          password: f.get("password"),
          turnstileToken: f.get("cf-turnstile-response"),
        }),
      });
    if (r.ok) {
      location.assign("/admin");
      return;
    }
    const d = await r.json().catch(() => ({ message: "Unable to sign in." }));
    setError(d.message);
    setBusy(false);
  }
  return (
    <main className="auth-page">
      <section>
        <Image
          src="/brand/mayport-logo.png"
          alt="Mayport"
          width={2048}
          height={1066}
        />
        <p className="eyebrow">Secure access</p>
        <h1>Company administration</h1>
        <p>
          Use your authorised Mayport credentials. Access is logged and
          restricted by role.
        </p>
        <form onSubmit={submit}>
          <label>
            Email address
            <input name="email" type="email" autoComplete="username" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={12}
              required
            />
          </label>
          <Turnstile />
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <button disabled={busy}>
            {busy ? "Verifying…" : "Sign in securely →"}
          </button>
        </form>
        <Link href="/">← Return to website</Link>
      </section>
    </main>
  );
}
