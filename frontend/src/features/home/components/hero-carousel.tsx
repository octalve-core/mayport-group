"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {heroStories} from "../data";

export function HeroCarousel(){
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false),[hovered,setHovered]=useState(false);
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let timer:ReturnType<typeof setInterval>|undefined;
  const update=()=>{if(timer)clearInterval(timer);if(!paused&&!hovered&&!media.matches)timer=setInterval(()=>setActive(v=>(v+1)%heroStories.length),6500);};
  update();media.addEventListener("change",update);return()=>{if(timer)clearInterval(timer);media.removeEventListener("change",update);};
 },[paused,hovered]);
 const heading="max-w-[65rem] text-[clamp(1.85rem,6.3vw,2.8rem)] font-medium leading-[1.12] tracking-[-.035em] [overflow-wrap:anywhere] md:text-[clamp(2.1rem,4.9vw,4.9rem)]";
 return <section className="relative isolate grid min-h-svh overflow-hidden bg-[#0B2D71] text-white" aria-roledescription="carousel" aria-label="Mayport highlights" onFocusCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setPaused(true);}} onPointerEnter={e=>{if(e.pointerType==="mouse")setHovered(true);}} onPointerLeave={()=>setHovered(false)}>
  {heroStories.map((story,index)=><article key={story.title} className={"col-start-1 row-start-1 flex min-h-svh items-end bg-cover bg-center transition-opacity duration-700 motion-reduce:transition-none "+(index===active?"relative z-10 opacity-100":"pointer-events-none absolute inset-0 opacity-0")} style={{backgroundImage:`linear-gradient(90deg,rgba(2,18,35,.88),rgba(2,18,35,.18)),url('${story.image}')`}} aria-hidden={index!==active} inert={index!==active}>
   <div className="mx-auto w-[min(90%,88rem)] space-y-5 pt-28 pb-28 sm:space-y-6 sm:pt-36 sm:pb-32">
    <p className="text-xs font-medium uppercase tracking-[.18em] text-[#8ed1ff]">{story.eyebrow}</p>
    {index===active?<h1 className={heading}>{story.title}</h1>:<h2 className={heading}>{story.title}</h2>}
    <p className="max-w-[38rem] text-base leading-relaxed text-white/90 md:text-lg">{story.summary}</p>
    <Link className="inline-flex min-h-11 items-center gap-2 border-b-2 border-[#59B836] pb-1 font-medium text-white! hover:text-[#b4e7a2]! focus-visible:text-[#b4e7a2]!" href={story.href}>{story.linkLabel} <span aria-hidden="true">→</span></Link>
   </div>
  </article>)}
  <div className="absolute inset-x-0 bottom-6 z-20 mx-auto flex w-[min(90%,88rem)] items-center justify-between">
   <div className="flex gap-3">{heroStories.map((story,index)=><button key={story.title} type="button" onClick={()=>{setActive(index);setPaused(true);}} className="grid h-11 w-10 place-items-center" aria-label={`Show story ${index+1}`} aria-current={index===active?"true":undefined}><span className={"h-1 w-full rounded-full "+(index===active?"bg-[#59B836]":"bg-white/60")}/></button>)}</div>
   <button type="button" className="grid size-11 place-items-center rounded-full border border-white/60 text-sm hover:bg-white/15" onClick={()=>setPaused(v=>!v)} aria-label={paused?"Resume slideshow":"Pause slideshow"}>{paused?"▶":"Ⅱ"}</button>
  </div>
 </section>;
}
