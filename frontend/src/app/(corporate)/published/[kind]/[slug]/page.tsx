import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {cache} from "react";
import {ArticlePage} from "@/src/features/media/press-releases/components/article-page";
import {articleCover,type ArticlePage as NewsRecords} from "@/src/features/media/press-releases/article-data";
import Link from "next/link";
import {CorporateIntro,EditorialSection,ClosingSection} from "@/src/components/shared/corporate-editorial";
import {isPublicKind,type PublishedRecord} from "@/src/components/shared/published-content";
import {djangoRead} from "@/src/lib/django/server";
import {ApplicationForm} from "@/src/features/workspace/components/application-form";
import {VideoPlayer} from "@/src/features/media/overview/components/video-player";
import {DocumentCard} from "@/src/features/media/overview/components/document-card";
const readRecord=cache((kind:string,slug:string)=>djangoRead<PublishedRecord>("business/public/content/"+kind+"/"+slug+"/"));
export async function generateMetadata({params}:{params:Promise<{kind:string;slug:string}>}):Promise<Metadata>{
 const {kind,slug}=await params;
 if(kind!=="news"||!/^[A-Za-z0-9_-]{1,160}$/.test(slug))return {};
 const result=await readRecord(kind,slug);
 if(!result.data)return {title:"Press release unavailable",robots:{index:false,follow:false}};
 const item=result.data;
 return {title:item.title,description:item.summary,openGraph:{type:"article",title:item.title,description:item.summary,publishedTime:item.published_at,images:[articleCover(item)]}};
}
export default async function Page({params}:{params:Promise<{kind:string;slug:string}>}){
 const {kind,slug}=await params;if(!isPublicKind(kind)||!/^[A-Za-z0-9_-]{1,160}$/.test(slug))notFound();
 const result=await readRecord(kind,slug);
 if(result.status===404)notFound();
 if(!result.data)return <main className="mp05-page"><CorporateIntro eyebrow="Mayport" title="Information unavailable" summary="Please try again later." tone="navy"/></main>;
 const item=result.data;
 if(kind==="news"){
   const related=await djangoRead<NewsRecords>("business/public/content/news/");
   return <ArticlePage item={item} records={related.data?.results??[]}/>;
 }
 return <main className="mp05-page"><CorporateIntro eyebrow={kind} title={item.title} summary={item.summary} tone="navy"/><EditorialSection eyebrow="Published information" title={item.title}>{kind==="media"&&item.publication&&<div className="mx-auto mb-8 max-w-4xl"><VideoPlayer title={item.title} url={item.publication.url}/><a href={item.publication.url} target="_blank" rel="noopener noreferrer" className="mp-arrow">Watch on YouTube ↗</a></div>}{kind==="document"&&item.publication&&<div className="mb-8 max-w-md"><DocumentCard item={item}/></div>}<div className="mpw-body mpw-public-body">{item.body}</div>{item.closes_at&&<p>Closing date: {new Date(item.closes_at).toISOString().slice(0,10)} (UTC)</p>}{kind==="vacancy"&&<ApplicationForm vacancy={item.id}/>}<Link className="mp-arrow" href={"/published/"+kind}>All published records →</Link></EditorialSection><ClosingSection title="Connect with Mayport." text="Contact our team for further information."/></main>;
}
