"use client";
import {useState} from "react";
import {platform} from "@/src/lib/django/client";
export function SignOutButton(){const [busy,setBusy]=useState(false),[error,setError]=useState(false);return <div><button disabled={busy} onClick={async()=>{setBusy(true);setError(false);try{await platform("auth/logout","POST",{});location.assign("/sign-in");}catch{setError(true);}finally{setBusy(false);}}}>{busy?"Signing out…":"Sign out"}</button>{error&&<p role="alert">Sign out could not be confirmed. Retry before leaving this device.</p>}</div>}
