import Image from "next/image";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { documentUrl, publicationDate, publicationLanguages } from "../publication";

export function DocumentCard({item}:{item:PublishedRecord}) {
  const publication=item.publication;
  const url=publication&&documentUrl(publication.url);
  if(!publication||!url)return null;
  const cover=publication.cover==="policy"?"policy":publication.cover==="capability"?"capability":"default";
  return <article data-document-card className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-[#0B2D71]/15 bg-white">
    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-[#e9eef4] p-5"><Image src={"/images/media/overview/document-cover-"+cover+".svg"} alt="" width={640} height={840} unoptimized className="h-full max-h-[17rem] w-auto object-contain shadow-lg"/></div>
    <div className="flex flex-1 flex-col items-start gap-3 p-5">
      <p className="text-xs text-[#52606f]">{[publication.category||"Corporate publication",publicationLanguages[publication.language],publicationDate(item.published_at)].filter(Boolean).join(" · ")}</p>
      <h3 className="text-lg font-medium leading-snug text-[#0B2D71]! [overflow-wrap:anywhere]">{item.title}</h3>
      {item.summary&&<p className="text-sm leading-relaxed text-[#25364a] [overflow-wrap:anywhere]">{item.summary}</p>}
      <a href={url} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-11 items-center gap-2 font-medium text-[#0B2D71]! underline-offset-4 hover:underline focus-visible:underline" aria-label={"Open or download "+item.title+" (new tab)"}>Open or download <span aria-hidden="true">↗</span></a>
    </div>
  </article>;
}
