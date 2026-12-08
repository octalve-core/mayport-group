import Link from "next/link";
import {configuration,djangoRead} from "@/src/lib/django/server";
import {EditorialSection} from "./corporate-editorial";
import type {Publication} from "@/src/features/media/overview/publication";
export type PublishedRecord={id:string;kind:string;slug:string;title:string;summary:string;body?:string;closes_at?:string|null;published_at:string;revision:number;publication?:Publication};
export const publicKinds=["page","service","project","news","media","document","vacancy"] as const;
export type PublicKind=typeof publicKinds[number];
export function isPublicKind(value:string):value is PublicKind{return publicKinds.some(kind=>kind===value);}
export async function PublishedCollection({kind,title}:{kind:PublicKind;title:string}){
 if(!configuration())return null;
 const result=await djangoRead<{results:PublishedRecord[];next_page:number|null}>("business/public/content/"+kind+"/");
 if(result.status!==200||!result.data)return <EditorialSection eyebrow="Published information" title={title} tone="paper"><p role="status">Published records are temporarily unavailable. Please contact Mayport for information.</p></EditorialSection>;
 if(!result.data.results.length)return <EditorialSection eyebrow="Published information" title={title} tone="paper"><p>No approved records have been published in this collection.</p></EditorialSection>;
 return <EditorialSection eyebrow="Published information" title={title} tone="paper"><div className="mp05-directory">{result.data.results.map(item=><article key={item.id}><h3>{item.title}</h3><p>{item.summary}</p><Link href={"/published/"+kind+"/"+encodeURIComponent(item.slug)} className="mp-arrow">Read more →</Link></article>)}</div>{result.data.next_page&&<p><Link className="mp-arrow" href={"/published/"+kind+"?page="+result.data.next_page}>More published records →</Link></p>}</EditorialSection>;
}
