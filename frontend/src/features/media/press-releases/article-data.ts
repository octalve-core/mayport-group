import type { PublishedRecord } from "@/src/components/shared/published-content";
import {publicationDate} from "@/src/features/media/overview/publication";

const covers:Record<string,string> = {
 default:"/images/media/press-releases/default.webp",
 operations:"/images/media/press-releases/operations.png",
 marine:"/images/media/press-releases/marine.webp",
 safety:"/images/media/press-releases/safety.webp",
};
export function articleCover(item:PublishedRecord){const key=item.publication?.cover??"default";return Object.hasOwn(covers,key)?covers[key]:covers.default;}
export function articleCategory(item:PublishedRecord){return item.publication?.category?.trim()||"Company news";}
export function articleHref(item:PublishedRecord){return "/published/news/"+encodeURIComponent(item.slug);}
export {publicationDate};
export function readMinutes(body:string){return Math.max(1,Math.ceil(body.trim().split(/\s+/).filter(Boolean).length/220));}
export function relatedArticles(item:PublishedRecord,records:PublishedRecord[]){
 return records.filter(other=>other.kind==="news"&&other.id!==item.id&&other.slug!==item.slug)
 .sort((a,b)=>Number(articleCategory(b)===articleCategory(item))-Number(articleCategory(a)===articleCategory(item))||b.published_at.localeCompare(a.published_at)).slice(0,6);
}
export type ArticlePage = {results:PublishedRecord[];next_page:number|null};
export function pageNumber(value:unknown){return typeof value==="string"&&/^\d{1,5}$/.test(value)&&Number(value)>0&&Number(value)<=10000?Number(value):1;}
