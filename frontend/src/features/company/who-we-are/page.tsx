import {whoWeAreData} from "./data";
import {EditorialContent} from "./sections/editorial-content";
import {InnerPageHero} from "@/src/components/shared/inner-page-hero";
import {HomeNews} from "@/src/features/home/sections/home-news";
export function WhoWeArePage(){return <main data-page="who-we-are" className="bg-white"><InnerPageHero title={whoWeAreData.title} summary={whoWeAreData.summary}/><EditorialContent/><HomeNews/></main>;}
