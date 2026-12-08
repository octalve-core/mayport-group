import Image from "next/image";
import Link from "next/link";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { documentUrl, publicationDate, publicationLanguages } from "@/src/features/media/overview/publication";

export function PublicationRow({item}:{item:PublishedRecord}){
 const metadata=item.publication;
 const url=metadata&&documentUrl(metadata.url);
 const cover=metadata?.cover==="policy"?"policy":metadata?.cover==="capability"?"capability":"default";
 const titleClass="font-medium leading-snug text-[#005DA8]! underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71] [overflow-wrap:anywhere]";
 return <article data-publication-row className="grid h-full min-w-0 grid-cols-[clamp(4.5rem,7vw,7rem)_minmax(0,1fr)] items-start gap-4 border-b border-[#0B2D71]/15 pb-6">
   <div className="grid aspect-square w-full place-items-center overflow-hidden border border-[#dce0e4] bg-[#f3f5f7] p-2">
    <Image src={"/images/media/overview/document-cover-"+cover+".svg"} alt="" width={640} height={840} unoptimized className="h-auto max-h-full w-full object-contain"/>
   </div>
   <div className="flex min-w-0 flex-col items-start gap-2">
    <h4 className="text-[clamp(1.05rem,1.25vw,1.25rem)] font-medium">
     {url?<a className={titleClass} href={url} target="_blank" rel="noopener noreferrer" aria-label={"Open "+item.title+" (new tab)"}>{item.title} <span aria-hidden="true">↗</span></a>:<Link className={titleClass} href={"/published/document/"+encodeURIComponent(item.slug)}>{item.title} →</Link>}
    </h4>
    <p className="text-sm leading-relaxed text-[#535960]">{[metadata?.category||"Corporate publication",metadata&&publicationLanguages[metadata.language],publicationDate(item.published_at)].filter(Boolean).join(" · ")}</p>
    {item.summary&&<p className="text-sm leading-relaxed text-[#30343B] [overflow-wrap:anywhere]">{item.summary}</p>}
    {url&&<a className="inline-flex min-h-11 items-center text-sm font-medium text-[#0B2D71]! underline-offset-4 hover:underline focus-visible:underline" href={url} target="_blank" rel="noopener noreferrer" aria-label={"Open or download "+item.title+" (new tab)"}>Open or download ↗</a>}
   </div>
 </article>;
}
