import indexed from "./hero-media.generated.json";
export type HeroMedia={image?:string;video?:string};
const media:Record<string,HeroMedia>=indexed;
const folder:Record<string,string>={"who-we-are":"whoweare","services":"whatwedo","projects":"projects","sustainability":"sustainability","media":"media","careers":"careers","contact":"contact","published":"published"};
export function resolveHeroMedia(pathname:string):HeroMedia{
 const parts=pathname.split("/").filter(Boolean);
 const first=parts[0]||"";
 const group=folder[first]||"legal";
 const stem=group==="legal"?first:parts.at(-1)===first?"overview-"+group:parts.at(-1)||"overview-"+group;
 const fallback=media["published/overview-published"];
 const overview=media[group+"/overview-"+group]||fallback;
 const chosen=media[group+"/"+stem];
 return {image:chosen?.image||overview?.image||"/images/home/digital-operations.png",video:chosen?.video};
}
