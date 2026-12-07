"use client";
import {useState,type FormEvent} from "react";
import Image from "next/image";
import Link from "next/link";
import {platform,PlatformError} from "@/src/lib/django/client";
import type {Account} from "@/src/app/lib/auth/session";
type Ceremony={status:string;challenge_id:string;public_key:unknown};
type NativeCredential=PublicKeyCredential & {toJSON:()=>unknown};
const webauthn=()=>PublicKeyCredential as unknown as {
 parseRequestOptionsFromJSON:(input:unknown)=>PublicKeyCredentialRequestOptions;
 parseCreationOptionsFromJSON:(input:unknown)=>PublicKeyCredentialCreationOptions;
};
export default function SignIn(){
 const [mode,setMode]=useState<"login"|"enroll">("login");
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;setBusy(true);setError("");setNotice("");
  const form=e.currentTarget;const values=new FormData(form);const password=values.get("password");
  try{
   const result=await platform<Ceremony>("auth/"+mode,"POST",mode==="login"?{email:values.get("email"),password}:{code:values.get("code"),password});
   form.reset();
   if(result.status==="passkey_required"){
    if(!window.isSecureContext||typeof PublicKeyCredential==="undefined")throw new Error("Passkeys require a compatible browser and secure connection.");
    const api=webauthn();
    if(typeof api.parseRequestOptionsFromJSON!=="function"||typeof api.parseCreationOptionsFromJSON!=="function")throw new Error("Update your browser to use administrator passkeys.");
    setNotice("Complete verification using your registered device or security key.");
    const credential=await (mode==="login"?navigator.credentials.get({publicKey:api.parseRequestOptionsFromJSON(result.public_key)}):navigator.credentials.create({publicKey:api.parseCreationOptionsFromJSON(result.public_key)})) as NativeCredential|null;
    if(!credential||typeof credential.toJSON!=="function")throw new Error("Passkey verification was not completed.");
    const finish=await platform<Ceremony>("auth/"+mode+"/finish","POST",{challenge_id:result.challenge_id,credential:credential.toJSON()});
    if(mode==="enroll"&&finish.status==="enrolled"){setMode("login");setNotice("Passkey enrolled. Sign in again with your password and passkey.");return;}
    if(finish.status!=="authenticated")throw new Error("Authentication incomplete.");
   }else if(result.status!=="authenticated")throw new Error("Authentication incomplete.");
   const account=await platform<Account>("accounts/me");
   location.assign(account.role==="staff"?"/portal":"/admin");
  }catch(err){setError(err instanceof PlatformError?err.message:"Unable to complete sign-in or passkey verification. Try again or contact your authorised administrator.");setNotice("");}
  finally{setBusy(false);}
 }
 return <main className="grid min-h-dvh place-items-center bg-[#f9fafb] px-4 py-10"><section className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><Image src="/brand/mayport-logo.png" alt="Mayport" width={2048} height={1066} className="mx-auto h-auto w-36"/><p className="text-center text-xs font-medium text-[#0B2D71]">Mayport secure access</p><h1 className="text-2xl font-medium leading-tight text-[#0B2D71]">{mode==="login"?"Welcome to your workspace":"Enrol your administrator passkey"}</h1><p className="text-sm leading-relaxed text-slate-600">{mode==="login"?"Use your authorised company account. Privileged roles require an additional passkey.":"Use the single-use enrolment or recovery code provided by your authorised operator."}</p><form className="mpw-form" key={mode} onSubmit={submit}>
 {mode==="login"?<label>Email address<input name="email" type="email" autoComplete="username" required maxLength={320}/></label>:<label>Enrolment code<input name="code" autoComplete="off" required maxLength={43} minLength={43}/></label>}
 <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={1024}/></label>
 {error&&<p role="alert" className="mpw-error">{error}</p>}{notice&&<p role="status">{notice}</p>}
 <button className="min-h-12 rounded-xl bg-[#0B2D71] px-5 py-3 text-sm font-medium text-white disabled:opacity-50" disabled={busy}>{busy?"Verifying…":mode==="login"?"Sign in securely →":"Register passkey →"}</button></form>
 <button className="min-h-11 w-full rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-[#0B2D71] hover:bg-slate-50 disabled:opacity-50" type="button" disabled={busy} onClick={()=>{setMode(mode==="login"?"enroll":"login");setError("");setNotice("");}}>{mode==="login"?"Have an authorised enrolment code?":"Return to sign in"}</button><Link className="block text-center text-sm text-[#0B2D71] hover:underline" href="/">← Return to website</Link></section></main>;
}
