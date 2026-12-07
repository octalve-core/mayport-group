"use client";
import {usePathname} from "next/navigation";
import {useCallback,useEffect,useRef,useState} from "react";
import {resolveHeroMedia} from "@/src/lib/hero-media";

export function InnerPageHero({title,summary,mediaPath}:{title:string;summary?:string;mediaPath?:string}){
 const pathname=usePathname();
 return <HeroScene key={pathname+"|"+(mediaPath||"")} pathname={mediaPath||pathname} title={title} summary={summary}/>;
}
function HeroScene({pathname,title,summary}:{pathname:string;title:string;summary?:string}){
 const media=resolveHeroMedia(pathname);
 const video=useRef<HTMLVideoElement>(null);
 const [imageReady,setImageReady]=useState(false);
 const [imageFailed,setImageFailed]=useState(false);
 const [videoReady,setVideoReady]=useState(false);
 const [videoFailed,setVideoFailed]=useState(false);
 const [playing,setPlaying]=useState(false);
 const imageRef=useCallback((el:HTMLImageElement|null)=>{if(el?.complete&&el.naturalWidth>0)setImageReady(true);},[]);
 useEffect(()=>{
  const el=video.current;if(!el)return;
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync=()=>{if(motion.matches)el.pause();else void el.play().catch(()=>{});};
  sync();motion.addEventListener("change",sync);
  return()=>{el.pause();motion.removeEventListener("change",sync);};
 },[media.video]);
 const toggle=()=>{const el=video.current;if(!el)return;if(el.paused)void el.play().catch(()=>{});else el.pause();};
 const size=title.length>33?" ih-long":title.length>20?" ih-medium":"";
 const showImage=!!media.image&&imageReady&&!imageFailed;
 const showVideo=!!media.video&&videoReady&&!videoFailed;
 const state=showVideo?"video":showImage?"image":"empty";
 return <section className={"ih-hero"+size} aria-labelledby="inner-page-title" data-hero-path={pathname} data-hero-image={media.image} data-media-state={state}>
   <div className="ih-media" aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element -- local pre-optimized hero media must retain its exact URL */}
    {media.image&&!imageFailed&&<img ref={imageRef} src={media.image} alt="" loading="eager" fetchPriority="high" className={showImage?"ih-ready":""} onLoad={()=>setImageReady(true)} onError={()=>{setImageFailed(true);setImageReady(false);}}/>}
    {media.video&&!videoFailed&&<video key={media.video} ref={video} src={media.video} muted loop playsInline preload="metadata" tabIndex={-1} className={showVideo?"ih-ready":""} onLoadedData={()=>setVideoReady(true)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>{setVideoFailed(true);setVideoReady(false);setPlaying(false);}}/>}
   </div>
   <div className="ih-picture">
    {media.video&&!videoFailed&&<button type="button" className="ih-play" aria-label={playing?"Pause background video":"Play background video"} onClick={toggle}>{playing?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7h2v10H9zm4 0h2v10h-2z"/></svg>:<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 10 6-10 6z"/></svg>}</button>}
   </div>
   <div className="ih-mask"><h1 id="inner-page-title">{title}</h1></div>
   <div className="ih-summary" id="page-overview">{summary&&<p>{summary}</p>}</div>
 </section>;
}
