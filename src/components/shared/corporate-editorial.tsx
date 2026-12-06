import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type Tone = "navy" | "teal" | "plum" | "rust" | "forest" | "paper" | "white";
type Entry = {title:string;text?:string};
type Destination = {title:string;text:string;href:string};

export function CorporateIntro({eyebrow,title,summary,image,tone="navy"}:{eyebrow:string;title:string;summary:string;image?:string;tone?:Tone}) {
 return <><section className={"mp05-banner mp05-"+tone}>{image && <Image src={image} alt="" fill sizes="100vw" priority/>}<div className="shell mp05-banner-copy"><p className="mp-kicker">{eyebrow}</p><a href="#page-overview" className="mp-arrow">Explore this page ↓</a></div></section><section id="page-overview" className="title-stage mp05-title"><div className="shell"><h1 style={image?{backgroundImage:"url('"+image+"')"}:undefined}>{title}</h1><p>{summary}</p></div></section></>;
}
export function EditorialSection({eyebrow,title,intro,tone="white",children}:{eyebrow:string;title:string;intro?:string;tone?:Tone;children:ReactNode}) {
 return <section className={"mp-editorial mp05-"+tone}><div className="shell"><div className="mp-editorial-heading"><p className="mp-kicker">{eyebrow}</p><h2>{title}</h2>{intro && <p>{intro}</p>}</div>{children}</div></section>;
}
export function StatementPanel({eyebrow,title,text,image,tone="navy",reverse=false,link}:{eyebrow:string;title:string;text:string;image:string;tone?:Tone;reverse?:boolean;link?:{href:string;label:string}}) {
 return <section className="mp-editorial"><div className="shell"><div className={"mp05-split mp05-"+tone+(reverse?" mp05-reverse":"")}><div className="mp05-split-copy"><p className="mp-kicker">{eyebrow}</p><h2>{title}</h2><p>{text}</p>{link && <Link className="mp-arrow" href={link.href}>{link.label} →</Link>}</div><div className="mp05-split-image"><Image src={image} alt="" fill sizes="(max-width: 760px) 100vw, 50vw"/></div></div></div></section>;
}
export function TextPanels({items,layout="pair"}:{items:Entry[];layout?:"pair"|"list"|"mosaic"}) {
 return <div className={"mp05-panels mp05-panels-"+layout}>{items.map((item,i)=><article key={item.title}><p className="mp-kicker">{String(i+1).padStart(2,"0")}</p><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</article>)}</div>;
}
export function LinkDirectory({items}:{items:Destination[]}) {
 return <div className="mp05-directory">{items.map(item=><article key={item.href+item.title}><h3>{item.title}</h3><p>{item.text}</p><Link className="mp-arrow" href={item.href}>Explore {item.title.toLowerCase()} →</Link></article>)}</div>;
}
export function ProcessTimeline({items}:{items:Entry[]}) {
 return <ol className="mp05-timeline">{items.map((item,i)=><li key={item.title}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span><div><h3>{item.title}</h3>{item.text && <p>{item.text}</p>}</div></li>)}</ol>;
}
export function DetailPanels({items}:{items:{title:string;text:string}[]}) {
 return <div className="mp-thematic-stack">{items.map((item,i)=><details key={item.title} open={i===0}><summary>{item.title}</summary><div className="mp-thematic-copy"><p>{item.text}</p></div></details>)}</div>;
}
export function EvidenceNotice({title,text,href="/contact",label="Contact Mayport"}:{title:string;text:string;href?:string;label?:string}) {
 return <div className="mp05-notice"><h3>{title}</h3><p>{text}</p><Link className="mp-arrow" href={href}>{label} →</Link></div>;
}
export function ClosingSection({title,text,href="/contact/enquiry",label="Start an enquiry",tone="navy"}:{title:string;text:string;href?:string;label?:string;tone?:Tone}) {
 return <section className={"mp-editorial mp05-closing mp05-"+tone}><div className="shell"><h2>{title}</h2><p>{text}</p><Link className="mp-arrow" href={href}>{label} →</Link></div></section>;
}
