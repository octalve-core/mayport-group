import Link from "next/link";
import {HomeNews} from "@/src/features/home/sections/home-news";
import type {PublishedRecord} from "@/src/components/shared/published-content";
import {articleCover,articleCategory,articleHref,relatedArticles} from "../article-data";

export function RelatedNews({item,records}:{item:PublishedRecord;records:PublishedRecord[]}){
 const stories=relatedArticles(item,records).map(record=>({title:record.title,image:articleCover(record),category:articleCategory(record),href:articleHref(record)}));
 if(stories.length)return <HomeNews stories={stories} related/>;
 return <section data-related-news className="bg-[#0B2D71] px-6 py-20 text-center text-white" aria-labelledby="related-news-heading"><h2 id="related-news-heading" className="text-3xl font-medium text-white!">Related articles</h2><p className="mt-4 text-white">Explore more company news and insights from Mayport.</p><Link href="/media/press-releases" className="mt-7 inline-flex min-h-12 items-center rounded-md border border-white px-6 font-medium text-white! hover:bg-white hover:text-[#0B2D71]! focus-visible:bg-white focus-visible:text-[#0B2D71]!">View all press releases →</Link></section>;
}
