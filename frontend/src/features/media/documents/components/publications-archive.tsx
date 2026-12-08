"use client";

import Link from "next/link";
import {useState} from "react";
import type {PublishedRecord} from "@/src/components/shared/published-content";
import {publicationLanguages} from "@/src/features/media/overview/publication";
import {PublicationRow} from "./publication-row";

type Collection={results:PublishedRecord[];next_page:number|null};
const category=(item:PublishedRecord)=>item.publication?.category?.trim()||"Corporate publication";
const year=(item:PublishedRecord)=>item.published_at.slice(0,4);
const month=(item:PublishedRecord)=>item.published_at.slice(0,7);
const monthTitle=(key:string)=>{const date=new Date(key+"-01T00:00:00Z");return Number.isNaN(date.valueOf())?"Other publications":new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"UTC"}).format(date);};
const action="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#0B2D71] px-5 py-2 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white!";
const field="w-full min-w-0 rounded-md border border-[#9ca9b8] bg-white px-3 py-3 text-sm text-[#30343B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B2D71]";
export function PublicationsArchive({data,page=1,unavailable=false}:{data:Collection;page?:number;unavailable?:boolean}){
 const [topic,setTopic]=useState("");
 const [language,setLanguage]=useState("");
 const [selectedYear,setYear]=useState("");
 const [query,setQuery]=useState("");
 const records=data.results;
 const categories=[...new Set(records.map(category))].sort();
 const languages=[...new Set(records.map(item=>item.publication?.language??""))].filter(Boolean);
 const years=[...new Set(records.map(year))].sort().reverse();
 const search=query.trim().toLocaleLowerCase();
 const visible=records.filter(item=>(!topic||category(item)===topic)&&(!language||item.publication?.language===language)&&(!selectedYear||year(item)===selectedYear)&&(!search||[item.title,item.summary,category(item)].join(" ").toLocaleLowerCase().includes(search)));
 const groups=new Map<string,PublishedRecord[]>();
 for(const item of visible){const key=month(item);groups.set(key,[...(groups.get(key)??[]),item]);}
 const active=Boolean(topic||language||selectedYear||query);
 function reset(){setTopic("");setLanguage("");setYear("");setQuery("");}
 return <section data-publications-archive aria-labelledby="publications-heading" className="bg-white px-[5vw] py-[clamp(3rem,5vw,6rem)] text-[#0B2D71]">
   <div className="mx-auto max-w-[86.5rem]">
    <h2 id="publications-heading" className="text-[clamp(2rem,3vw,3rem)] font-medium leading-tight">Explore our publications</h2>
    <p className="mt-4 max-w-[50rem] text-base leading-relaxed text-[#30343B] md:text-lg">Find official company documents, policies and technical resources in our corporate publication archive.</p>
    <div className="mt-10 grid min-w-0 gap-10 lg:grid-cols-[minmax(12rem,16rem)_minmax(0,1fr)] lg:gap-12">
     <aside aria-label="Publication filters" className="min-w-0">
      <fieldset className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
       <legend className="mb-4 w-full border-b border-[#0B2D71]/20 pb-3 text-lg font-medium">Filter publications on this page</legend>
       <label className="grid gap-2 text-sm font-medium">Search<input aria-label="Search" className={field} type="search" maxLength={150} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search publications"/></label>
       <label className="grid gap-2 text-sm font-medium">Document type<select aria-label="Document type" className={field} value={topic} onChange={e=>setTopic(e.target.value)}><option value="">All document types</option>{categories.map(value=><option key={value} value={value}>{value}</option>)}</select></label>
       <label className="grid gap-2 text-sm font-medium">Language<select aria-label="Language" className={field} value={language} onChange={e=>setLanguage(e.target.value)}><option value="">All languages</option>{languages.map(value=><option key={value} value={value}>{publicationLanguages[value as keyof typeof publicationLanguages]||value}</option>)}</select></label>
       <label className="grid gap-2 text-sm font-medium">Year<select aria-label="Year" className={field} value={selectedYear} onChange={e=>setYear(e.target.value)}><option value="">All years</option>{years.map(value=><option key={value} value={value}>{value}</option>)}</select></label>
       {active&&<button type="button" onClick={reset} className={action}>Clear filters</button>}
      </fieldset>
     </aside>
     <div className="min-w-0">
      <p role="status" className="mb-6 text-sm text-[#535960]">{unavailable?"Publications are temporarily unavailable.":visible.length+" of "+records.length+" publications on this page"}</p>
      {Array.from(groups.entries()).map(([key,items])=><section key={key} aria-labelledby={"pub-"+key} className="mb-10">
       <h3 id={"pub-"+key} className="mb-6 text-[clamp(1.5rem,2vw,2rem)] font-medium leading-snug">{monthTitle(key)}</h3>
       <div className="grid grid-cols-1 items-stretch gap-x-7 gap-y-6 md:grid-cols-2">{items.map(item=><PublicationRow item={item} key={item.id}/>)}</div>
      </section>)}
      {!visible.length&&!unavailable&&<p className="py-8 text-[#30343B]">{active?"No publications match these filters.":page===1?"Official publications will appear here as they are released.":"No publications on this page."}</p>}
      {(page>1||data.next_page)&&<nav aria-label="Publication pages" className="mt-7 flex flex-wrap items-center justify-between gap-4">{page>1?<Link className={action} href={"?page="+(page-1)}>← Previous page</Link>:<span/>}<span className="text-sm">Page {page}</span>{data.next_page?<Link className={action} href={"?page="+data.next_page}>Next page →</Link>:<span/>}</nav>}
     </div>
    </div>
   </div>
 </section>;
}
