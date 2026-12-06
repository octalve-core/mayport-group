import { redirect } from "next/navigation";
import { djangoRead } from "@/src/lib/django/server";
export type AppRole="super_admin"|"corporate_admin"|"editor"|"approver"|"hr_admin"|"hse_officer"|"operations_editor"|"enquiry_officer"|"staff"|"auditor";
export type Account={id:string;name:string;role:AppRole;department:string;capabilities:string[];draft_kinds:string[];can_review:boolean;global_scope:boolean};
export async function getSession(){
 const result=await djangoRead<Account>("accounts/me/",true);
 return result.status===200&&result.data?.id&&Array.isArray(result.data.capabilities)&&Array.isArray(result.data.draft_kinds)?result.data:null;
}
export async function requireRole(roles:AppRole[]){
 const session=await getSession();if(!session)redirect("/sign-in");
 if(!roles.includes(session.role))redirect("/portal");
 return session;
}
export async function getApiSession(roles:AppRole[]){const s=await getSession();return s&&roles.includes(s.role)?s:null;}
