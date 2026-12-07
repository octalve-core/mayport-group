"use client";
import Image from "next/image";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState} from "react";
import {resolveHeroMedia} from "@/src/lib/hero-media";

export function InnerPageHero({title,summary}:{title:string;summary?:string}){
 const pathname=usePathname();
 return <HeroScene key={pathname} pathname={pathname} title={title} summary={summary}/>;
}
function HeroScene({pathname,title,summary}:{pathname:string;title:string;summary?:string}){
 const media=resolveHeroMedia(pathname);
 const video=useRef<HTMLVideoElement>(null);
 const [playing,setPlaying]=useState(false);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const el=video.current;if(!el)return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>{if(motion.matches)el.pause();else void el.play().catch(()=>{});};
  sync();motion.addEventListener("change",sync);
  return()=>{el.pause();motion.removeEventListener("change",sync);};
 },[media.video]);
 const toggle=()=>{const el=video.current;if(!el)return;if(el.paused)void el.play().catch(()=>{});else el.pause();};
 const size=title.length>33?" ih-long":title.length>20?" ih-medium":"";
 return <section className={"ih-hero"+size} aria-labelledby="inner-page-title" data-hero-path={pathname}>
   <div className="ih-media" aria-hidden="true">
    <Image src={media.image!} alt="" fill sizes="100vw" priority unoptimized />
    {media.video&&!failed&&<video key={media.video} ref={video} src={media.video} poster={media.image} muted loop playsInline preload="metadata" tabIndex={-1} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{setFailed(true);setPlaying(false);}}/>}
   </div>
   <div className="ih-picture">
    {media.video&&!failed&&<button type="button" className="ih-play" aria-label={playing?"Pause background video":"Play background video"} onClick={toggle}>{playing?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7h2v10H9zm4 0h2v10h-2z"/></svg>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 10 6-10 6z"/></svg>}</button>}
   </div>
   <div className="ih-mask"><h1 id="inner-page-title">{title}</h1></div>
   <div className="ih-summary" id="page-overview">{summary&&<p>{summary}</p>}</div>
 </section>;
}
