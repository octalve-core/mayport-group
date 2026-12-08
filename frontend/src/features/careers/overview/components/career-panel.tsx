import Image from "next/image";
import Link from "next/link";
export function CareerPanel({title,description,image,href,label,green=false}:{title:string;description:string;image:string;href:string;label:string;green?:boolean}){
 return <article className={"grid overflow-hidden rounded-[16px] md:grid-cols-2 "+(green?"bg-[#16472C]":"bg-[#0B2D71]")} data-career-panel>
  <div className="relative aspect-square min-w-0 md:aspect-auto md:min-h-[clamp(25rem,35vw,37rem)]"><Image src={image} alt="" fill unoptimized sizes="(min-width: 768px) 35vw, 90vw" className="object-cover"/></div>
  <div className="flex min-w-0 flex-col justify-center p-[clamp(2rem,3vw,3.5rem)] text-white">
   <h2 className="text-[clamp(2rem,3vw,3rem)] font-medium leading-tight text-[#83d6f4]!">{title}</h2>
   <p className="mt-6 text-base leading-[1.6] text-white md:text-lg">{description}</p>
   <Link href={href} className="mt-6 inline-flex min-h-12 self-start items-center gap-3 font-medium text-white! underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">↗ {label}</Link>
  </div>
 </article>;
}
