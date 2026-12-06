import { fabricationData } from "./data";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";
export function FabricationPage(){return <main className="mp05-page" data-page="fabrication"><CorporateIntro eyebrow={fabricationData.eyebrow} title={fabricationData.title} summary={fabricationData.summary} tone="plum" /><EditorialContent/></main>}
