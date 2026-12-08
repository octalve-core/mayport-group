"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { publicationDate, youtubeVideoId } from "../publication";
import { VideoPlayer } from "./video-player";

const arrow="grid size-11 place-items-center rounded-full border border-white/60 text-white hover:bg-white hover:text-[#0B2D71] focus-visible:bg-white focus-visible:text-[#0B2D71] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-white";
function poster(item:PublishedRecord) {
  const cover=item.publication?.cover;
  return cover==="operations"?"/images/media/overview/video-operations.png":cover==="marine"?"/images/media/overview/video-marine.webp":"/images/media/overview/video-placeholder.webp";
}
export function FeaturedVideos({records,unavailable=false}:{records:PublishedRecord[];unavailable?:boolean}) {
  const [index,setIndex]=useState(0);
  const videos=records.filter(item=>item.publication&&youtubeVideoId(item.publication.url));
  const active=videos[Math.min(index,Math.max(0,videos.length-1))];
  const prev=videos[index-1],next=videos[index+1];
  const change=(n:number)=>setIndex(Math.max(0,Math.min(videos.length-1,n)));
  const preview=(item:PublishedRecord|undefined,offset:number)=>item?<button type="button" tabIndex={-1} aria-label={"Show "+item.title} onClick={()=>change(index+offset)} className="relative h-full w-full overflow-hidden bg-[#071d43]"><Image src={poster(item)} alt="" fill unoptimized sizes="26vw" className="object-cover opacity-85 hover:opacity-100 transition-opacity motion-reduce:transition-none"/></button>:<div aria-hidden="true"/>;
  return <section data-featured-videos aria-labelledby="featured-videos-heading" className="overflow-hidden bg-[#0B2D71] py-[clamp(3.5rem,6vw,6rem)] text-white">
    <div className="mx-auto mb-10 max-w-[48rem] px-6 text-center">
      <h2 id="featured-videos-heading" className="text-[clamp(1.8rem,2.2vw,2.5rem)] font-medium text-white!">Featured videos</h2>
      <p className="mt-4 text-base leading-relaxed text-white">Explore the people, perspectives and technical capabilities behind Mayport’s work across the energy value chain.</p>
    </div>
    {active?<div role="group" aria-label="Featured videos" aria-roledescription="carousel" onKeyDown={e=>{if(e.target instanceof HTMLButtonElement&&["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();change(index+(e.key==="ArrowRight"?1:-1));}}}>
      <div className="grid items-stretch gap-5 px-[5vw] md:grid-cols-[1fr_46vw_1fr] md:px-0">
        <div className="hidden md:block">{preview(prev,-1)}</div>
        <VideoPlayer key={active.id+":"+active.revision} title={active.title} url={active.publication!.url} poster={poster(active)}/>
        <div className="hidden md:block">{preview(next,1)}</div>
      </div>
      <div className="mx-auto mt-6 grid w-[90%] items-start gap-4 md:w-[46vw] md:grid-cols-[1fr_auto]">
        <div aria-live="polite"><h3 className="font-medium text-white!">{active.title}</h3><p className="mt-2 text-sm text-white">{[active.publication?.category||"Mayport videos",publicationDate(active.published_at)].filter(Boolean).join(" | ")}</p>{active.summary&&<p className="mt-3 text-sm leading-relaxed">{active.summary}</p>}<a className="mt-3 inline-flex min-h-11 items-center text-sm text-white! underline underline-offset-4" href={active.publication!.url} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></div>
        {videos.length>1&&<div className="flex flex-wrap items-center gap-2"><button type="button" className={arrow} disabled={index===0} onClick={()=>change(index-1)} aria-label="Previous video">←</button><span className="text-sm tabular-nums" aria-live="polite">{index+1} / {videos.length}</span><button type="button" className={arrow} disabled={index===videos.length-1} onClick={()=>change(index+1)} aria-label="Next video">→</button></div>}
      </div>
      <p className="mx-auto mt-4 w-[90%] text-xs text-white/90 md:w-[46vw]">Playing a video connects to YouTube. <Link href="/privacy" className="text-white! underline">Privacy notice</Link>.</p>
    </div>:<div className="mx-auto grid max-w-[46rem] justify-items-center gap-5 px-6 text-center"><div className="relative aspect-video w-full overflow-hidden bg-[#071d43]"><Image src="/images/media/overview/video-placeholder.webp" alt="" fill unoptimized sizes="90vw" className="object-cover opacity-70"/></div><p role="status" className="text-white">{unavailable?"Video updates are temporarily unavailable.":"New video features will appear here as they are published."}</p></div>}
    <div className="mt-8 text-center"><Link href="/media/gallery" className="inline-flex min-h-12 items-center rounded-md border border-white px-6 font-medium text-white! hover:bg-white hover:text-[#0B2D71]! focus-visible:bg-white focus-visible:text-[#0B2D71]!">Explore the media gallery →</Link></div>
  </section>;
}
