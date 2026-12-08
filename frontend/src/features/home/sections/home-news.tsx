"use client";
import Image from "next/image";
import Link from "next/link";
import {useState,useRef} from "react";
// Undated editorial links until approved news has been published.
const defaultStories=[
 {title:"Our people and the principles behind our work",image:"/header/whoweare/overview-whoweare.webp",href:"/who-we-are",category:"Company"},
 {title:"Precision and technical capability across operations",image:"/header/whatwedo/calibration-technical.webp",href:"/services/calibration-technical",category:"Operations"},
 {title:"Responsible operations and a focus on safety",image:"/header/sustainability/health-safety.webp",href:"/sustainability/health-safety",category:"Sustainability"},
 {title:"Explore career opportunities at Mayport",image:"/header/careers/overview-careers.webp",href:"/careers",category:"Careers"}
];
export type NewsStory={title:string;image:string;href:string;category:string};
export function HomeNews({stories=defaultStories,related=false}:{stories?:NewsStory[];related?:boolean}={}){
 const [active,setActive]=useState(0);
 const start=useRef<number|null>(null);
 const last=stories.length-1;
 const move=(next:number)=>setActive(Math.min(last,Math.max(0,next)));
 const arrow=related?"grid size-11 shrink-0 place-items-center rounded-full border border-white text-xl text-white! hover:bg-white! hover:text-[#0B2D71]! focus-visible:bg-white! focus-visible:text-[#0B2D71]! disabled:invisible focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white":"grid size-11 shrink-0 place-items-center rounded-full border border-[#101010] text-xl text-[#101010]! hover:bg-[#101010]! hover:text-white! focus-visible:bg-[#101010]! focus-visible:text-white! disabled:invisible focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71]";
 const moreHref=related?"/media/press-releases":"/media";
 const moreClass=related?"border-white text-white! hover:bg-white hover:text-[#0B2D71]! focus-visible:bg-white focus-visible:text-[#0B2D71]!":"border-[#0B2D71] text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white!";
 if(!stories.length)return null;
 return <section data-related-news={related?true:undefined} className={"mh-news-track overflow-hidden py-[clamp(5rem,12vw,12rem)] "+(related?"bg-[#0B2D71] text-white ":"bg-[#f3f3f3] text-[#0B2D71] ")+"[--featured:78vw] [--small:57vw] [--gap:1rem] md:[--featured:clamp(19rem,32vw,24rem)] md:[--small:clamp(14rem,23.3vw,17.5rem)] md:[--gap:1.5rem] xl:[--featured:clamp(20rem,22.3vw,27rem)] xl:[--small:clamp(14rem,16.3vw,19.7rem)]"} aria-labelledby="mh-news-heading" aria-roledescription="carousel" onKeyDown={e=>{if(e.key==="ArrowLeft"){e.preventDefault();move(active-1);}if(e.key==="ArrowRight"){e.preventDefault();move(active+1);}}}>
  <div className="mx-auto mb-8 w-[86%] md:hidden"><p className={"text-sm font-medium "+(related?"text-white!":"")}>Newsroom</p><h2 id="mh-news-heading" className={"mt-2 text-3xl font-medium "+(related?"text-white!":"")}>{related?"Related articles":"Latest at Mayport"}</h2></div>
  <div className="overflow-hidden [touch-action:pan-y]" onTouchStart={e=>{start.current=e.touches[0]?.clientX??null;}} onTouchEnd={e=>{if(start.current!==null){const delta=e.changedTouches[0].clientX-start.current;if(Math.abs(delta)>50)move(active+(delta<0?1:-1));start.current=null;}}}>
   <div className="mh-news-moving flex w-max items-center gap-[var(--gap)] transition-transform duration-500 ease-out motion-reduce:transition-none" style={{transform:`translateX(calc(50vw - var(--featured) / 2 - (var(--small) + var(--gap)) * ${active+1}))`}}>
    <div className={"w-[var(--small)] shrink-0 pr-6 text-left max-md:invisible transition-opacity duration-300 motion-reduce:transition-none "+(active===0?"opacity-100":"opacity-0")} aria-hidden={active!==0}><p className={"text-lg font-medium "+(related?"text-white!":"")}>Newsroom</p><p className={"mt-7 text-[clamp(2rem,3vw,3.5rem)] font-medium leading-[1.12] tracking-tight "+(related?"text-white!":"")}>{related?<>Related<br/>articles</>:<>Latest at<br/>Mayport</>}</p></div>
    {stories.map((story,index)=><article key={story.href} data-story-index={index} aria-label={`${index+1} of ${stories.length}`} className={"mh-news-slide shrink-0 overflow-hidden rounded-[7px] text-white transition-[width,background-color] duration-500 motion-reduce:transition-none "+(index===active?"mh-news-featured w-[var(--featured)] "+(related?"bg-[#005DA8]":"bg-[#0B2D71]"):"w-[var(--small)] bg-[#0063b8]")}>
     <div className="relative aspect-video bg-[#0B2D71]"><Image src={story.image} alt="" fill unoptimized sizes="(max-width:767px) 78vw, 27vw" className="object-cover"/></div>
     <div className={"flex flex-col items-start gap-3 "+(index===active?"min-h-[clamp(14rem,14.8vw,18rem)] p-6":"min-h-[clamp(11rem,10.7vw,13rem)] p-4")}>
      <p className={(index===active?"text-sm":"text-xs")+(related?" text-white!":"")}>{story.category}</p><h3 className={"font-medium leading-snug break-words "+(related?"text-white! ":"")+(index===active?"text-[clamp(1.25rem,1.6vw,1.9rem)]":"text-[clamp(1rem,1.17vw,1.35rem)]")}>{story.title}</h3><Link tabIndex={index===active?0:-1} href={story.href} className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium text-white! hover:underline focus-visible:underline">→ {related?"Read the article":"Explore"}</Link>
     </div>
    </article>)}
    <div className={"w-[var(--small)] shrink-0 px-4 max-md:invisible "+(active===last?"visible":"invisible")} aria-hidden={active!==last}><Link tabIndex={active===last?0:-1} className={"inline-flex min-h-12 items-center rounded-md border px-5 text-sm font-medium "+moreClass} href={moreHref}>See more →</Link></div>
   </div>
  </div>
  <div className="mt-12 flex items-center justify-center gap-2" aria-label="Newsroom carousel controls"><button type="button" className={arrow} disabled={active===0} aria-label="Previous story" onClick={()=>move(active-1)}>←</button>{stories.map((story,index)=><button type="button" key={story.href} aria-label={`Show newsroom story ${index+1}`} aria-current={active===index?"true":undefined} className="grid h-11 min-w-5 place-items-center" onClick={()=>move(index)}><span className={"h-2 rounded-full transition-[width] motion-reduce:transition-none "+(index===active?(related?"w-6 bg-white":"w-6 bg-black"):(related?"w-2 bg-white/50":"w-2 bg-neutral-400"))}/></button>)}<button type="button" className={arrow} disabled={active===last} aria-label="Next story" onClick={()=>move(active+1)}>→</button><span className="sr-only" role="status">Story {active+1} of {stories.length}: {stories[active].title}</span></div>
  {active===last&&<div className="mt-5 text-center md:hidden"><Link href={moreHref} className={"inline-flex min-h-11 items-center rounded-md border px-5 font-medium "+moreClass}>See more →</Link></div>}
 </section>;
}
