"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { platform } from "@/src/lib/django/client";
import {InnerPageHero} from "@/src/components/shared/inner-page-hero";
import { Header } from "../../components/header";
import { Footer } from "../../components/footer";
import { Turnstile } from "@/src/components/security/turnstile";
export default function Enquiry() {
  const [state, setState] = useState<"idle" | "busy" | "success" | "error">(
    "idle",
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [reference, setReference] = useState("");
  const permittedTypes = ["service","partnership","vendor","media","career","general"];
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("type");
    const select = formRef.current?.elements.namedItem("type");
    if (select instanceof HTMLSelectElement && value && ["service","partnership","vendor","media","career","general"].includes(value)) select.value = value;
  }, []);
  function resetVerification() {
    (window as Window & {turnstile?: {reset: () => void}}).turnstile?.reset();
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    setReference("");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      if(data.companyWebsite){setState("error");return;}
      const token = await platform<{csrf_token:string;privacy_version:string}>("business/public/intake/csrf");
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json", "x-csrftoken": token.csrf_token },
        body: JSON.stringify({name:data.name,email:data.email,phone:data.phone,organisation:data.organisation,category:data.type,message:data.message,privacy_version:token.privacy_version,turnstile_token:data["cf-turnstile-response"]||""}),
      });
      if (!response.ok) { setState("error"); return; }
      const result = await response.json() as { reference?: unknown };
      if (typeof result.reference === "string") setReference(result.reference);
      setState("success");
      const selected = typeof data.type === "string" && permittedTypes.includes(data.type) ? data.type : "";
      form.reset();
      const select = form.elements.namedItem("type");
      if (select instanceof HTMLSelectElement) select.value = selected;
    } catch {
      setState("error");
    } finally {
      resetVerification();
    }
  }
  return (
    <>
      <Header />
      <main id="mayport-content" tabIndex={-1} className="ih-enquiry-page">
        <InnerPageHero title="How can Mayport help?" summary="Provide enough detail for our team to route your request. Please do not submit confidential technical or personal information."/>
        <section className="form-page section">
        <div className="shell form-layout">
          <div>
            <p className="eyebrow">Secure enquiry</p>
            <h2>Secure enquiry</h2>
            <p>
              Provide enough detail for our team to route your request. Please
              do not submit confidential technical or personal information.
            </p>
          </div>
          <form ref={formRef} className="mp05-form" onSubmit={submit} aria-busy={state === "busy"}>
            <label>
              Full name *<input name="name" required minLength={2} maxLength={160} autoComplete="name" />
            </label>
            <label>
              Work email *
              <input name="email" type="email" required maxLength={320} autoComplete="email" />
            </label>
            <label>
              Phone number
              <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
            </label>
            <label>
              Organisation
              <input name="organisation" maxLength={180} autoComplete="organization" />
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
              <textarea name="message" required minLength={10} maxLength={5000} rows={7} />
            </label>
            <label className="honeypot">
              Company website
              <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
            </label>
            <p className="mp05-privacy-note">We use the information you submit to review and respond to your enquiry. Read our <Link href="/privacy">privacy notice</Link> before submitting.</p>
            <Turnstile />
            <button disabled={state === "busy"}>
              {state === "busy" ? "Submitting…" : "Submit enquiry →"}
            </button>
            {state === "success" && (
              <p role="status" className="form-success">
                Thank you. Your enquiry has been received.{reference && <> Your reference is <strong>{reference}</strong>.</>}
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
        </section>
      </main>
      <Footer />
    </>
  );
}
