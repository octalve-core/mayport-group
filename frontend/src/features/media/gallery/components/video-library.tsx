import Link from "next/link";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { VideoPlayer } from "@/src/features/media/overview/components/video-player";
import { publicationDate, publicationLanguages, youtubeVideoId } from "@/src/features/media/overview/publication";

type Collection={results:PublishedRecord[];next_page:number|null};
const action="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#0B2D71] px-5 py-2 text-sm font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71]";
function poster(item:PublishedRecord){
 const cover=item.publication?.cover;
 return cover==="operations"?"/images/media/overview/video-operations.png":cover==="marine"?"/images/media/overview/video-marine.webp":"/images/media/overview/video-placeholder.webp";
}
export function VideoLibrary({data,page=1,unavailable=false}:{data:Collection;page?:number;unavailable?:boolean}){
 const videos=data.results.filter(item=>item.publication&&youtubeVideoId(item.publication.url));
 const resources=data.results.filter(item=>!item.publication||!youtubeVideoId(item.publication.url));
 return <section data-video-library aria-labelledby="video-library-heading" className="bg-white px-[5vw] py-[clamp(3rem,5vw,6rem)] text-[#0B2D71]">
  <div className="mx-auto max-w-[76rem]">
   <div className="mb-10 max-w-[48rem]">
    <h2 id="video-library-heading" className="text-[clamp(2rem,3vw,3rem)] font-medium leading-tight">Explore our videos</h2>
    <p className="mt-4 text-base leading-relaxed text-[#30343B] md:text-lg">Discover Mayport through company features, technical insights and stories from across our energy, engineering and marine services.</p>
   </div>
   <div className="divide-y divide-[#0B2D71]/20">
    {videos.map(item=><article data-library-video key={item.id} id={"video-"+item.slug} className="grid min-w-0 scroll-mt-28 items-start gap-6 py-[clamp(2rem,4.25vw,4.5rem)] first:pt-0 md:grid-cols-2 md:gap-8">
      <div className="min-w-0 [&_[data-video-player]]:min-h-[200px]"><VideoPlayer key={item.id+":"+item.revision} title={item.title} url={item.publication!.url} poster={poster(item)}/></div>
      <div className="min-w-0">
       <h3 className="text-[clamp(1.5rem,2.2vw,2.125rem)] font-medium leading-[1.2] tracking-tight text-[#0B2D71]! [overflow-wrap:anywhere]">{item.title}</h3>
       <p className="mt-3 text-sm leading-relaxed text-[#535960]">{[item.publication!.category||"Mayport videos",publicationLanguages[item.publication!.language],publicationDate(item.published_at)].filter(Boolean).join(" · ")}</p>
       {item.summary&&<p className="mt-5 text-base leading-[1.7] text-[#30343B] md:text-lg [overflow-wrap:anywhere]">{item.summary}</p>}
       <a href={item.publication!.url} target="_blank" rel="noopener noreferrer" className={"mt-6 "+action} aria-label={"Watch "+item.title+" on YouTube (new tab)"}><span aria-hidden="true" className="text-red-600">▶</span> Watch on YouTube <span aria-hidden="true">↗</span></a>
      </div>
    </article>)}
   </div>
   {!videos.length&&<p role="status" className="py-8 text-[#30343B]">{unavailable?"Video updates are temporarily unavailable. Please check again later.":page===1?"Video features will appear here as they are published.":"No videos on this page."}</p>}
   {videos.length>0&&<p className="mt-4 text-sm text-[#535960]">Playing a video connects to YouTube. <Link href="/privacy" className="text-[#0B2D71]! underline">Privacy notice</Link>.</p>}
   {resources.length>0&&<div className="mt-10 border-t border-[#0B2D71]/20 pt-8"><h3 className="text-xl font-medium">Other media resources</h3><ul className="mt-5 space-y-3">{resources.map(item=><li key={item.id}><Link href={"/published/media/"+encodeURIComponent(item.slug)} className="text-[#0B2D71]! underline-offset-4 hover:underline">{item.title} →</Link></li>)}</ul></div>}
   {(page>1||data.next_page)&&<nav aria-label="Video library pages" className="mt-9 flex flex-wrap items-center justify-between gap-4">{page>1?<Link className={action} href={"?page="+(page-1)}>← Previous page</Link>:<span/>}<span className="text-sm">Page {page}</span>{data.next_page?<Link className={action} href={"?page="+data.next_page}>Next page →</Link>:<span/>}</nav>}
  </div>
 </section>;
}
