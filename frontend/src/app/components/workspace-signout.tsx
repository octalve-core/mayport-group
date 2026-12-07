"use client";
import {useState} from "react";
import {WorkspaceIcon} from "@/src/features/workspace/components/workspace-ui";
import {platform} from "@/src/lib/django/client";
export function SignOutButton(){const [busy,setBusy]=useState(false),[error,setError]=useState(false);return <div><button type="button" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/25 px-3 py-2 text-sm font-medium text-white hover:bg-white/10 disabled:opacity-50" disabled={busy} onClick={async()=>{setBusy(true);setError(false);try{await platform("auth/logout","POST",{});location.assign("/sign-in");}catch{setError(true);}finally{setBusy(false);}}}><WorkspaceIcon name="logout"/>{busy?"Signing out…":"Sign out"}</button>{error&&<p role="alert">Sign out could not be confirmed. Retry before leaving this device.</p>}</div>}
