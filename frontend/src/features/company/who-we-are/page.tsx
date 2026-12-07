import { whoWeAreData } from "./data";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { HomeNews } from "@/src/features/home/sections/home-news";
export function WhoWeArePage(){return <main className="mp05-page" data-page="who-we-are"><CorporateIntro eyebrow={whoWeAreData.eyebrow} title={whoWeAreData.title} summary={whoWeAreData.summary} tone="navy" image="/images/company/mayport-introduction.png"/><EditorialContent/><HomeNews/></main>}
