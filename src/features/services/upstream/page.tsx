import { upstreamData } from "./data";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";
export function UpstreamPage(){return <main className="mp05-page" data-page="upstream"><CorporateIntro eyebrow={upstreamData.eyebrow} title={upstreamData.title} summary={upstreamData.summary} tone="navy" image="/images/home/refinery-night.png"/><EditorialContent/></main>}
