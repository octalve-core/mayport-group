"use client";
import {useState,type FormEvent} from "react";
import Link from "next/link";
import {Turnstile} from "@/src/components/security/turnstile";
import {platform,PlatformError} from "@/src/lib/django/client";
export function ApplicationForm({vacancy}:{vacancy:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[reference,setReference]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(busy)return;setBusy(true);setError("");setReference("");const form=e.currentTarget;const fd=new FormData(form);
 try{const csrf=await platform<{privacy_version:string}>("business/public/intake/csrf");const response=await platform<{reference:string}>("business/public/applications","POST",{vacancy,name:fd.get("name"),email:fd.get("email"),phone:fd.get("phone"),statement:fd.get("statement"),privacy_version:csrf.privacy_version,turnstile_token:fd.get("cf-turnstile-response")||""},true);setReference(response.reference);form.reset();}
 catch(err){setError(err instanceof PlatformError?err.message:"Application could not be submitted. Try again.");}finally{setBusy(false);(window as Window&{turnstile?:{reset:()=>void}}).turnstile?.reset();}
 }
 return <form className="mpw-form mpw-application" onSubmit={submit}><h3>Apply for this vacancy</h3><p>Submit a brief application statement. Do not include identity documents or confidential records. Read the <Link href="/privacy">privacy notice</Link>.</p><label>Full name<input name="name" minLength={2} maxLength={160} required autoComplete="name"/></label><label>Email<input name="email" type="email" maxLength={320} required autoComplete="email"/></label><label>Phone<input name="phone" maxLength={40} autoComplete="tel"/></label><label>Application statement<textarea name="statement" minLength={10} maxLength={5000} rows={6} required/></label><Turnstile action="mayport-application"/><button disabled={busy} className="mp-button">{busy?"Submitting…":"Submit application"}</button>{error&&<p role="alert">{error}</p>}{reference&&<p role="status">Application received. Reference: {reference}</p>}</form>;
}
