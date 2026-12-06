"use client";
import { FormEvent, useState } from "react";
import { Header } from "../../components/header";
import { Footer } from "../../components/footer";
import { Turnstile } from "@/src/components/security/turnstile";
export default function Enquiry() {
  const [state, setState] = useState<"idle" | "busy" | "success" | "error">(
    "idle",
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const form = e.currentTarget,
      data = Object.fromEntries(new FormData(form));
    data.turnstileToken = data["cf-turnstile-response"];
    const r = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    setState(r.ok ? "success" : "error");
    if (r.ok) form.reset();
  }
  return (
    <>
      <Header />
      <main id="mayport-content" tabIndex={-1} className="form-page section">
        <div className="shell form-layout">
          <div>
            <p className="eyebrow">Secure enquiry</p>
            <h1>How can Mayport help?</h1>
            <p>
              Provide enough detail for our team to route your request. Please
              do not submit confidential technical or personal information.
            </p>
          </div>
          <form onSubmit={submit}>
            <label>
              Full name *<input name="name" required maxLength={160} />
            </label>
            <label>
              Work email *
              <input name="email" type="email" required maxLength={320} />
            </label>
            <label>
              Phone number
              <input name="phone" type="tel" maxLength={40} />
            </label>
            <label>
              Organisation
              <input name="organisation" maxLength={180} />
            </label>
            <label>
              Enquiry type *
              <select name="type" required>
                <option value="">Select one</option>
                <option value="service">Request a service</option>
                <option value="partnership">Partnership</option>
                <option value="vendor">Vendor registration</option>
                <option value="media">Media</option>
                <option value="career">Careers</option>
                <option value="general">General enquiry</option>
              </select>
            </label>
            <label>
              Message *
              <textarea name="message" required maxLength={5000} rows={7} />
            </label>
            <label className="honeypot">
              Company website
              <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
            </label>
            <Turnstile />
            <button disabled={state === "busy"}>
              {state === "busy" ? "Submitting…" : "Submit enquiry →"}
            </button>
            {state === "success" && (
              <p role="status" className="form-success">
                Thank you. Your enquiry has been received.
              </p>
            )}
            {state === "error" && (
              <p role="alert" className="form-error">
                We could not submit your enquiry. Please review the form and try
                again.
              </p>
            )}
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
