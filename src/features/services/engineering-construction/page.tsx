import { engineeringConstructionData } from "./data";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";
export function EngineeringConstructionPage(){return <main className="mp05-page" data-page="engineering-construction"><CorporateIntro eyebrow={engineeringConstructionData.eyebrow} title={engineeringConstructionData.title} summary={engineeringConstructionData.summary} tone="navy" image="/images/home/refinery-night.png"/><EditorialContent/></main>}
