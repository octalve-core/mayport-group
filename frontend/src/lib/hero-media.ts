import indexed from "./hero-media.generated.json";
export type HeroMedia={image?:string;video?:string};
const media:Record<string,HeroMedia>=indexed;
const folders:Record<string,string>={"who-we-are":"whoweare","services":"whatwedo","projects":"projects","sustainability":"sustainability","media":"media","careers":"careers","contact":"contact","published":"published"};
/** Exact page media only: never borrow an unrelated photograph. */
export function resolveHeroMedia(pathname:string):HeroMedia{
 const parts=pathname.split("/").filter(Boolean);
 if(!parts.length||parts.some(part=>!/^[a-z0-9-]+$/.test(part)))return {};
 const first=parts[0];
 const group=Object.hasOwn(folders,first)?folders[first]:"legal";
 const stem=group==="legal"?parts.join("/"):parts.length===1?"overview-"+group:group==="published"?parts.slice(1).join("/"):parts.at(-1)!;
 const key=group+"/"+stem;
 return Object.hasOwn(media,key)?media[key]:{};
}
