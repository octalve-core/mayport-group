import Link from "next/link";
import { HomeNews } from "@/src/features/home/sections/home-news";
import { PublishedCollection, type PublishedRecord } from "@/src/components/shared/published-content";
import { configuration, djangoRead } from "@/src/lib/django/server";
import { FeaturedVideos } from "../components/featured-videos";
import { DocumentsGrid } from "../components/documents-grid";
import { SubscriptionCta } from "../components/subscription-cta";

type Page = {results:PublishedRecord[];next_page:number|null};
const rank=(records:PublishedRecord[])=>records.filter(item=>item.publication).sort((a,b)=>Number(b.publication!.featured)-Number(a.publication!.featured)||a.publication!.display_order-b.publication!.display_order||b.published_at.localeCompare(a.published_at));
export async function EditorialContent() {
  const [media,documents]=await Promise.all([djangoRead<Page>("business/public/content/media/"),djangoRead<Page>("business/public/content/document/")]);
  return <>
    <div className="[&_a[href='/media']]:hidden"><HomeNews/></div>
    <PublishedCollection kind="news" title="Company announcements"/>
    <div className="bg-white px-[5vw] py-6 text-center"><Link href="/media/press-releases" className="inline-flex min-h-11 items-center rounded-md border border-[#0B2D71] px-6 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white!">View news and press releases →</Link></div>
    <FeaturedVideos records={rank(media.data?.results??[]).slice(0,12)} unavailable={Boolean(configuration())&&media.status!==200}/>
    <DocumentsGrid records={rank(documents.data?.results??[]).slice(0,6)} unavailable={Boolean(configuration())&&documents.status!==200}/>
    <SubscriptionCta/>
  </>;
}
