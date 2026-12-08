"use client";
import Image from "next/image";
import { useState } from "react";
import { youtubeVideoId } from "../publication";

export function VideoPlayer({title,url,poster="/images/media/overview/video-placeholder.webp"}:{title:string;url:string;poster?:string}) {
  const [playing,setPlaying]=useState(false);
  const id=youtubeVideoId(url);
  if(!id)return null;
  return <div data-video-player className="relative aspect-video w-full overflow-hidden bg-[#071d43]">
    {playing?<iframe title={title} src={"https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&rel=0"} className="absolute inset-0 h-full w-full border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:
      <button type="button" onClick={()=>setPlaying(true)} aria-label={"Play "+title+" (loads YouTube)"} className="group absolute inset-0 grid size-full place-items-center overflow-hidden focus-visible:outline-3 focus-visible:outline-offset-[-4px] focus-visible:outline-white">
        <Image src={poster} alt="" fill unoptimized sizes="(min-width: 768px) 46vw, 90vw" className="object-cover"/>
        <span aria-hidden="true" className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors motion-reduce:transition-none"/>
        <span aria-hidden="true" className="relative grid size-16 place-items-center rounded-full border-2 border-white bg-[#0B2D71]/90 text-2xl text-white group-hover:bg-[#0B2D71]">▶</span>
      </button>}
  </div>;
}
