import Link from "next/link";
import type {Metadata} from "next";
import {CorporateIntro} from "@/src/components/shared/corporate-editorial";
import type {PublishedRecord} from "@/src/components/shared/published-content";
import {djangoRead} from "@/src/lib/django/server";
import {ApplicationWizard} from "@/src/features/careers/apply/components/application-wizard";
import {jobAction} from "@/src/features/careers/openings/components/job-list";
export const metadata:Metadata={title:"Application portal",robots:{index:false,follow:true}};
export default async function Page({searchParams}:{searchParams:Promise<{job?:string}>}){
 const {job}=await searchParams;
 const result=typeof job==="string"&&/^[A-Za-z0-9_-]{1,160}$/.test(job)?await djangoRead<PublishedRecord>("business/public/content/vacancy/"+job+"/"):null;
 const item=result?.data;
 return <main className="mp05-page bg-white" data-page="careers/apply"><CorporateIntro eyebrow="Careers" title="Application portal" summary="Complete your application in three steps using the approved vacancy and a secure CV link." tone="navy"/>{item?<ApplicationWizard key={item.id} vacancy={item.id} slug={item.slug} title={item.title} location={item.publication?.location} employment={item.publication?.category}/>:<section className="mx-auto max-w-[68rem] px-[5vw] py-16 text-[#0B2D71]"><h2 className="text-3xl font-medium">{job?"Vacancy unavailable":"Choose a vacancy to begin"}</h2><p className="mt-4 text-[#30343B]">Select an open, published role before providing personal information. If a vacancy has closed, review our current opportunities.</p><Link href="/careers/openings" className={jobAction+" mt-6"}>View current openings →</Link></section>}</main>;
}
