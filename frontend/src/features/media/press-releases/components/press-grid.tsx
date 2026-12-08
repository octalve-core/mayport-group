import Link from "next/link";
import type {ArticlePage} from "../article-data";
import {PressCard} from "./press-card";

const control="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#0B2D71] px-6 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white!";
export function PressGrid({data,page=1,unavailable=false}:{data:ArticlePage;page?:number;unavailable?:boolean}){
 return <section data-press-grid aria-labelledby="press-grid-heading" className="bg-white px-[5vw] py-[clamp(3rem,6vw,6rem)] text-[#0B2D71]">
  <div className="mx-auto max-w-[76rem]">
   <h2 id="press-grid-heading" className="mb-8 text-[clamp(2rem,3vw,3rem)] font-medium">Latest press releases</h2>
   {data.results.length?<div className="grid auto-rows-fr grid-cols-1 items-stretch gap-5 md:grid-cols-2 md:gap-7">{data.results.map(item=><PressCard key={item.id} item={item}/>)}</div>:<p role="status" className="py-8 text-[#343a40]">{unavailable?"Press releases are temporarily unavailable. Please check again later.":"Company announcements and press releases will appear here as they are published."}</p>}
   {(page>1||data.next_page)&&<nav aria-label="Press release pages" className="mt-9 flex flex-wrap items-center justify-between gap-4">{page>1?<Link className={control} href={"?page="+(page-1)}>← Previous page</Link>:<span/>}<span className="text-sm">Page {page}</span>{data.next_page?<Link className={control} href={"?page="+data.next_page}>Next page →</Link>:<span/>}</nav>}
  </div>
 </section>;
}