// Legacy component retained for callers; the public vacancy detail now links to the dedicated portal.
"use client";
import {ApplicationWizard} from "@/src/features/careers/apply/components/application-wizard";
export function ApplicationForm({vacancy,title,slug}:{vacancy:string;title:string;slug:string}){
 return <ApplicationWizard vacancy={vacancy} title={title} slug={slug}/>;
}
