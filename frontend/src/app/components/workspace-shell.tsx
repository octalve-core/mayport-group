import Link from "next/link";
import Image from "next/image";
import type {ReactNode} from "react";
import type {AppRole,Account} from "../lib/auth/session";
import {SignOutButton} from "./workspace-signout";
export function WorkspaceShell({mode,name,role,account,children}:{mode:"admin"|"portal";name:string;role:AppRole;account?:Account;children:ReactNode}){
 const can=(cap:string)=>account?.capabilities.includes(cap)??false;
 const content=Boolean(account?.can_review||account?.draft_kinds.length);
 const admin=[["Overview","/admin",true],["Content","/admin/content",content],["Services & projects","/admin/projects",content],["Media & documents","/admin/media",content],["Careers","/admin/careers",can("careers.manage")||Boolean(account?.can_review)],["Enquiries","/admin/enquiries",can("enquiries.manage")],["Audit","/admin/audit",can("audit.read")],["Users & roles","/admin/users",can("accounts.manage")],["Settings","/admin/settings",can("accounts.manage")],["Staff workspace","/portal",true]];
 const portal=[["Resources","/portal",true],["Notifications","/portal/notifications",true],["My profile","/portal/profile",true],["Administration","/admin",role!=="staff"]];
 return <div className="mpw-shell"><aside className="mpw-sidebar"><Link href="/" className="mpw-brand"><Image src="/brand/mayport-logo.png" alt="Mayport" width={2048} height={1066}/></Link><p>{mode==="admin"?"Corporate administration":"Staff workspace"}</p><nav aria-label="Workspace navigation">{(mode==="admin"?admin:portal).filter(x=>x[2]).map(([title,href])=><Link key={String(href)} href={String(href)}>{title}<span aria-hidden="true">›</span></Link>)}</nav><SignOutButton/></aside><div className="mpw-content"><header className="mpw-top"><div><small>Mayport secure workspace</small><strong>{name}</strong></div><span>{role.replaceAll("_"," ")}</span></header>{children}</div></div>;
}
