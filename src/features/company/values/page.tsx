import { valuesData } from "./data";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";
export function ValuesPage(){return <main className="mp05-page" data-page="values"><CorporateIntro eyebrow={valuesData.eyebrow} title={valuesData.title} summary={valuesData.summary} tone="plum" /><EditorialContent/><ClosingSection title="Connect with Mayport." text="Find the right information or discuss your requirements with our team." href="/contact" label="Contact Mayport"/></main>}
