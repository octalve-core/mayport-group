import Image from "next/image";
import Link from "next/link";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { articleCover,articleHref,publicationDate } from "../article-data";

export function PressCard({item}:{item:PublishedRecord}) {
 return <article data-press-card className="flex h-full min-w-0 flex-col rounded-[16px] bg-[#005DA8] p-[clamp(1rem,2vw,2rem)] text-white">
   <div className="relative aspect-[5/3] w-full overflow-hidden rounded-[12px] bg-[#0B2D71]">
     <Image src={articleCover(item)} alt="" fill unoptimized sizes="(min-width: 1536px) 580px, (min-width: 1024px) 40vw, 85vw" className="object-cover"/>
   </div>
   <div className="flex flex-1 flex-col items-start px-1 pt-[clamp(1.25rem,2vw,2rem)]">
     <time dateTime={item.published_at} className="text-base leading-relaxed text-white! md:text-lg">{publicationDate(item.published_at)}</time>
     <h3 className="mt-3 text-[clamp(1.65rem,2.35vw,2.65rem)] font-medium leading-[1.18] tracking-tight text-white! [overflow-wrap:anywhere]">{item.title}</h3>
     <Link href={articleHref(item)} aria-label={"Read the article: "+item.title} className="mt-auto inline-flex min-h-12 items-center gap-3 pt-[clamp(2.5rem,4vw,4.5rem)] pb-2 font-medium text-white! underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"><span aria-hidden="true">→</span> Read the article</Link>
   </div>
 </article>;
}
