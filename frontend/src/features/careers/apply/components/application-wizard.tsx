"use client";
import {useRef,useState,type FormEvent} from "react";
import Link from "next/link";
import {Turnstile} from "@/src/components/security/turnstile";
import {platform,PlatformError} from "@/src/lib/django/client";
import {cvLink} from "../cv-link";
import {saveDraft,restoreDraft,deleteDraft,type Draft} from "../draft-storage";
const labels=["Personal data","The job","Credentials"];
const field="mt-2 w-full min-w-0 rounded-md border border-[#a3afbd] bg-white px-3 py-3 text-[#30343B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2D71]";
const primary="inline-flex min-h-12 items-center justify-center rounded-md bg-[#59B836] px-6 py-3 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71] disabled:opacity-50";
const secondary="inline-flex min-h-12 items-center justify-center rounded-md border border-[#0B2D71] px-5 py-3 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71] disabled:opacity-50";
const blank:Draft={name:"",email:"",phone:"",statement:"",cv_url:"",step:0};
export function ApplicationWizard({vacancy,title,slug,location,employment}:{vacancy:string;title:string;slug:string;location?:string;employment?:string}){
 const [draft,setDraft]=useState<Draft>(blank),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[reference,setReference]=useState(""),[consent,setConsent]=useState(false),[passphrase,setPassphrase]=useState(""),[saveOpen,setSaveOpen]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null),submitting=useRef(false);
 function update(field:keyof Omit<Draft,"step">,value:string){setDraft(old=>({...old,[field]:value}));}
 function go(step:number){setDraft(old=>({...old,step}));setError("");requestAnimationFrame(()=>heading.current?.focus());}
 async function manage(action:"save"|"restore"|"delete"){
  if(busy)return;setBusy(true);setError("");setNotice("");
  try{
   if(action==="save"){await saveDraft(vacancy,draft,passphrase);setNotice("Encrypted draft saved in this browser for seven days.");}
   else if(action==="restore"){const restored=await restoreDraft(vacancy,passphrase);setDraft(restored);setConsent(false);setNotice("Draft restored. Review your details before submission.");requestAnimationFrame(()=>heading.current?.focus());}
   else{deleteDraft(vacancy);setNotice("Saved draft deleted.");}
   setPassphrase("");setSaveOpen(false);
  }catch(err){setError(err instanceof Error?err.message:"Draft storage is unavailable in this browser.");}finally{setBusy(false);}
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy||submitting.current)return;setError("");
  if(draft.step<2){go(draft.step+1);return;}
  if(!draft.name.trim()||!draft.email.trim()||draft.statement.trim().length<10){go(!draft.name.trim()||!draft.email.trim()?0:1);setError("Complete your personal data and job statement before submitting.");return;}
  const cv=cvLink(draft.cv_url);if(!cv){setError("Enter a valid HTTPS CV link from Google Drive, OneDrive or Dropbox.");return;}
  if(!consent){setError("Confirm that you have read the privacy notice.");return;}
  const fd=new FormData(e.currentTarget);const token=fd.get("cf-turnstile-response")||"";
  submitting.current=true;setBusy(true);
  try{
   const csrf=await platform<{privacy_version:string}>("business/public/intake/csrf");
   const result=await platform<{reference:string}>("business/public/applications","POST",{vacancy,name:draft.name.trim(),email:draft.email.trim(),phone:draft.phone.trim(),statement:draft.statement.trim(),cv_url:cv,privacy_version:csrf.privacy_version,turnstile_token:token},true);
   setReference(result.reference);setDraft(blank);setPassphrase("");setConsent(false);try{deleteDraft(vacancy);}catch{setNotice("Your application was received. Clear your saved draft manually from this browser.");}
  }catch(err){setError(err instanceof PlatformError&&err.status===409?"This vacancy is no longer accepting applications.":err instanceof PlatformError?err.message:"Application could not be submitted. Please try again.");}
  finally{setBusy(false);submitting.current=false;(window as Window&{turnstile?:{reset:()=>void}}).turnstile?.reset();}
 }
 return <section data-application-wizard className="mx-auto max-w-[68rem] px-[5vw] py-12 text-[#0B2D71]">
  <Link href={"/published/vacancy/"+encodeURIComponent(slug)} className="font-medium text-[#0B2D71]! hover:underline">← Back to vacancy</Link>
  <h2 className="mt-6 text-[clamp(1.8rem,3vw,3rem)] font-medium leading-tight text-[#0B2D71]!">Apply for {title}</h2>
  {reference?<div className="mt-8 rounded-xl border border-[#59B836] bg-[#f3f8f0] p-6" role="status"><h3 className="text-2xl font-medium">Application received</h3><p className="mt-3 text-[#30343B]">Keep this reference for your records: <strong className="break-all">{reference}</strong></p><Link className={primary+" mt-5"} href="/careers/openings">Back to current openings</Link>{notice&&<p>{notice}</p>}</div>:<>
  <ol aria-label="Application progress" className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">{labels.map((label,i)=><li key={label} aria-current={i===draft.step?"step":undefined} className={"flex min-w-0 flex-col items-start gap-2 border-b-4 pb-3 text-xs sm:flex-row sm:items-center sm:text-sm "+(i===draft.step?"border-[#59B836] font-medium":"border-[#dce0e4]")}><span aria-hidden="true" className={"grid size-8 shrink-0 place-items-center rounded-full "+(i<=draft.step?"bg-[#0B2D71] text-white":"bg-[#eef1f4]")}>{i<draft.step?"✓":i+1}</span>{label}</li>)}</ol>
  <div className="mt-8 rounded-xl border border-[#dce0e4] bg-white p-[clamp(1.25rem,3vw,3rem)]">
   <p className="text-sm text-[#535960]">Step {draft.step+1} of 3</p>
   <h3 tabIndex={-1} ref={heading} className="mt-2 text-2xl font-medium outline-none text-[#0B2D71]!">{labels[draft.step]}</h3>
   <form onSubmit={submit} className="mt-6 grid gap-6">
    {draft.step===0&&<><label className="block font-medium">Full name<input className={field} value={draft.name} onChange={e=>update("name",e.target.value)} required minLength={2} maxLength={160} autoComplete="name"/></label><label className="block font-medium">Email address<input type="email" className={field} value={draft.email} onChange={e=>update("email",e.target.value)} required maxLength={320} autoComplete="email"/></label><label className="block font-medium">Phone number (optional)<input type="tel" className={field} value={draft.phone} onChange={e=>update("phone",e.target.value)} maxLength={40} autoComplete="tel"/></label></>}
    {draft.step===1&&<><div className="rounded-lg bg-[#f3f5f7] p-5"><p className="text-sm text-[#535960]">Selected vacancy</p><p className="mt-1 text-xl font-medium">{title}</p><p className="mt-2 text-sm">{[location,employment].filter(Boolean).join(" · ")}</p></div><label className="block font-medium">Why are you a suitable candidate?<textarea className={field} value={draft.statement} onChange={e=>update("statement",e.target.value)} required minLength={10} maxLength={5000} rows={7}/></label><p className="text-sm text-[#535960]">Describe relevant experience, qualifications and skills. Do not include identity numbers or sensitive personal information.</p></>}
    {draft.step===2&&<><label className="block font-medium">CV link<input type="url" className={field} value={draft.cv_url} onChange={e=>update("cv_url",e.target.value)} required maxLength={2048} placeholder="https://drive.google.com/…"/></label><p className="text-sm leading-relaxed text-[#535960]">Use Google Drive, OneDrive or Dropbox. Share a view-only link accessible to the recruitment team. Check access before submitting. Do not share passports or other identity documents. No file upload is required.</p><div className="rounded-lg bg-[#f3f5f7] p-5 text-sm leading-relaxed text-[#30343B]"><h4 className="mb-3 font-medium">Review your application</h4><p className="break-all">{draft.name} · {draft.email}</p><p>{draft.phone}</p><p className="mt-2 whitespace-pre-line [overflow-wrap:anywhere]">{draft.statement}</p><button type="button" className="mt-3 underline" onClick={()=>go(0)}>Edit personal details</button><button type="button" className="ml-4 underline" onClick={()=>go(1)}>Edit job statement</button></div><label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>I have read the <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[#0B2D71]! underline">privacy notice</Link> and confirm that the information and CV link are suitable for recruitment review.</span></label><Turnstile action="mayport-application"/></>}
    <div className="flex flex-wrap justify-between gap-3">{draft.step>0?<button type="button" className={secondary} onClick={()=>go(draft.step-1)} disabled={busy}>Back</button>:<span/>}<button type="submit" className={primary} disabled={busy}>{busy?"Please wait…":draft.step===2?"Submit application":"Continue →"}</button></div>
   </form>
  </div>
  <div className="mt-6 rounded-lg bg-[#f3f5f7] p-5"><button type="button" className={secondary} onClick={()=>setSaveOpen(v=>!v)} aria-expanded={saveOpen} disabled={busy}>Save or restore draft</button>{saveOpen&&<div className="mt-5 grid gap-3"><p className="text-sm leading-relaxed text-[#30343B]">Optional: save an encrypted copy on this browser, which expires after seven days. Use a private device and a passphrase you can remember. Mayport cannot recover it. Drafts are not sent to HR until submission.</p><label className="font-medium">Draft passphrase<input className={field} type="password" autoComplete="off" value={passphrase} onChange={e=>setPassphrase(e.target.value)} minLength={12} maxLength={128}/></label><div className="flex flex-wrap gap-3"><button type="button" className={primary} disabled={busy} onClick={()=>manage("save")}>Save for later</button><button type="button" className={secondary} disabled={busy} onClick={()=>manage("restore")}>Restore saved draft</button><button type="button" className={secondary} disabled={busy} onClick={()=>manage("delete")}>Delete saved draft</button></div></div>}</div>
  {error&&<p role="alert" className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-red-900">{error}</p>}{notice&&<p role="status" className="mt-4 text-[#16472C]">{notice}</p>}
 </>}
 </section>;
}
