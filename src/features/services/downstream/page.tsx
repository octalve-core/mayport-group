import { downstreamData } from "./data";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";
export function DownstreamPage(){return <main className="mp05-page" data-page="downstream"><CorporateIntro eyebrow={downstreamData.eyebrow} title={downstreamData.title} summary={downstreamData.summary} tone="rust" image="/images/home/refinery-night.png"/><EditorialContent/></main>}
