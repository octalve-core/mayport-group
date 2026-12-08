import Image from "next/image";
import Link from "next/link";
import type {PublishedRecord} from "@/src/components/shared/published-content";
import {SubscriptionCta} from "@/src/features/media/overview/components/subscription-cta";
import {articleCategory,articleCover,publicationDate,readMinutes} from "../article-data";
import {ArticleBody} from "./article-body";
import {RelatedNews} from "./related-news";

export function ArticlePage({item,records}:{item:PublishedRecord;records:PublishedRecord[]}){
 const body=item.body??"";
 return <main className="mp05-page bg-white" data-press-article>
   <article className="bg-white px-[5vw] py-[clamp(3rem,6vw,6.5rem)] text-[#30343B]">
     <div className="mx-auto max-w-[50rem]">
       <Link href="/media/press-releases" className="mb-9 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#0B2D71]! hover:underline focus-visible:underline">← All press releases</Link>
       <h1 className="text-balance text-[clamp(2.25rem,4.4vw,4.25rem)] font-medium leading-[1.13] tracking-tight text-[#24272C]! [overflow-wrap:anywhere]">{item.title}</h1>
       {item.summary&&<p className="mt-6 text-[clamp(1.15rem,1.6vw,1.4rem)] leading-relaxed text-[#535960] [overflow-wrap:anywhere]">{item.summary}</p>}
       <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[#dce0e4] pb-6">
         <div className="flex items-center gap-3"><span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-[#0B2D71] text-sm font-medium text-white">M</span><div><p className="text-xs text-[#535960]">Published by</p><p className="text-sm font-medium text-[#30343B]">Mayport Newsroom</p></div></div>
         <div className="flex flex-wrap items-center gap-2 text-xs text-[#30343B]"><span className="rounded-full border border-[#b8c0c7] px-3 py-1 [overflow-wrap:anywhere]">{articleCategory(item)}</span><time className="rounded-full border border-[#b8c0c7] px-3 py-1" dateTime={item.published_at}>{publicationDate(item.published_at)}</time><span className="rounded-full border border-[#b8c0c7] px-3 py-1">{readMinutes(body)} min read</span></div>
       </div>
       <figure className="mt-8">
         <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#eef1f4]"><Image src={articleCover(item)} alt="" fill unoptimized sizes="(min-width: 900px) 800px, 90vw" className="object-cover"/></div>
         <figcaption className="mt-2 text-xs leading-relaxed text-[#535960]">Illustrative service environment.</figcaption>
       </figure>
       <div className="mt-9"><ArticleBody body={body}/></div>
     </div>
   </article>
   <RelatedNews item={item} records={records}/>
   <SubscriptionCta newsletter/>
 </main>;
}
