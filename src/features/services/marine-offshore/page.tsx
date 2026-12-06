import { marineOffshoreData } from "./data";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";
export function MarineOffshorePage(){return <main className="mp05-page" data-page="marine-offshore"><CorporateIntro eyebrow={marineOffshoreData.eyebrow} title={marineOffshoreData.title} summary={marineOffshoreData.summary} tone="teal" /><EditorialContent/></main>}
