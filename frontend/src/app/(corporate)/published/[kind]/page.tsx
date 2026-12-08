import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {CorporateIntro,EditorialSection} from "@/src/components/shared/corporate-editorial";
import {isPublicKind,type PublishedRecord} from "@/src/components/shared/published-content";
import {djangoRead} from "@/src/lib/django/server";
export default async function Page({params,searchParams}:{params:Promise<{kind:string}>;searchParams:Promise<{page?:string}>}){
 const {kind}=await params;if(!isPublicKind(kind))notFound();
 const input=(await searchParams).page;const page=input&&/^\d{1,5}$/.test(input)&&Number(input)>0&&Number(input)<=10000?Number(input):1;
 if(kind==="vacancy")redirect("/careers/openings"+(page>1?"?page="+page:""));
 if(kind==="news"||kind==="media"||kind==="document")redirect(({news:"/media/press-releases",media:"/media/gallery",document:"/media/documents"}[kind])+(page>1?"?page="+page:""));
 const data=await djangoRead<{results:PublishedRecord[];next_page:number|null}>("business/public/content/"+kind+"/?page="+page);
 return <main className="mp05-page"><CorporateIntro eyebrow="Mayport" title="Published information" summary="Approved corporate records." tone="navy"/><EditorialSection eyebrow={kind} title="Explore published records"><div className="mp05-directory">{data.data?.results.map(item=><article key={item.id}><h3>{item.title}</h3><p>{item.summary}</p><Link className="mp-arrow" href={"/published/"+kind+"/"+encodeURIComponent(item.slug)}>Read more →</Link></article>)}</div>{!data.data?<p>Published records are temporarily unavailable.</p>:!data.data.results.length?<p>No published records on this page.</p>:null}<div className="mpw-toolbar">{page>1&&<Link className="mp-arrow" href={"?page="+(page-1)}>Previous</Link>}{data.data?.next_page&&<Link className="mp-arrow" href={"?page="+data.data.next_page}>Next</Link>}</div></EditorialSection></main>;
}
