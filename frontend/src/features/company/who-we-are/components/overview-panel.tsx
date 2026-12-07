import Image from "next/image";
import Link from "next/link";
import type {ReactNode} from "react";

type Tone = "navy"|"blue"|"green"|"burgundy"|"forest"|"ocean"|"wine";
const tones:Record<Tone,string>={
 navy:"bg-[#0B2D71] text-white",
 blue:"bg-[#0078F0] text-[#000A16]",
 green:"bg-[#59B836] text-[#06182d]",
 burgundy:"bg-[#690021] text-white",
 forest:"bg-[#16472C] text-white",
 ocean:"bg-[#005DA8] text-white",
 wine:"bg-[#831840] text-white",
};
type Props={id:string;title:string;description:string;statement:string;href:string;label:string;primary:Tone;secondary:Tone;reverse?:boolean;image?:string;media?:ReactNode};
/** Local to the Who we are overview. Other page families do not depend on it. */
export function OverviewPanel({id,title,description,statement,href,label,primary,secondary,reverse=false,image,media}:Props){
 return <section data-company-panel={id} data-direction={reverse?"reverse":"forward"} aria-labelledby={id+"-heading"} className="grid w-full overflow-hidden rounded-[14px] md:grid-cols-2 md:min-h-[40rem] lg:min-h-[clamp(35rem,46.9vw,50rem)]">
  <div data-panel-intro className={`flex min-w-0 flex-col justify-center gap-6 px-[clamp(1.5rem,3.3vw,3.5rem)] py-12 md:row-start-1 md:py-16 ${reverse?"md:col-start-2":"md:col-start-1"} ${tones[primary]}`}>
   <h2 id={id+"-heading"} className="max-w-[38rem] text-[clamp(2.15rem,4.1vw,4.6rem)] font-medium leading-[1.12] tracking-[-.035em] [overflow-wrap:anywhere]">{title}</h2>
   <p className="max-w-[31rem] text-[clamp(1rem,1.35vw,1.38rem)] leading-[1.48]">{description}</p>
  </div>
  <div data-panel-story className={`grid min-w-0 grid-rows-[auto_1fr] md:row-start-1 md:grid-rows-[minmax(0,1fr)_minmax(0,1fr)] ${reverse?"md:col-start-1":"md:col-start-2"} ${tones[secondary]}`}>
   <div data-panel-image className="relative min-h-0 min-w-0 overflow-hidden bg-[#0B2D71] max-md:aspect-[16/10]">
    {media??(image?<Image src={image} alt="" fill unoptimized sizes="(min-width: 768px) 41vw, 90vw" className="object-cover object-center"/>:null)}
   </div>
   <div data-panel-copy className="flex min-w-0 flex-col items-start justify-between gap-8 px-[clamp(1.5rem,2.8vw,3rem)] py-[clamp(1.75rem,2.8vw,3rem)]">
    <p className="text-[clamp(1.3rem,2.25vw,2.4rem)] font-medium leading-[1.24] tracking-[-.02em] [overflow-wrap:anywhere]">{statement}</p>
    <Link href={href} className="inline-flex min-h-11 max-w-full items-center gap-3 self-start text-base font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"><span aria-hidden="true">→</span><span>{label}</span></Link>
   </div>
  </div>
 </section>;
}
