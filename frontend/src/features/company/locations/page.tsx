import { locationsData } from "./data";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";
export function LocationsPage(){return <main className="mp05-page" data-page="locations"><CorporateIntro eyebrow={locationsData.eyebrow} title={locationsData.title} summary={locationsData.summary} tone="teal" /><EditorialContent/><ClosingSection title="Connect with Mayport." text="Find the right information or discuss your requirements with our team." href="/contact" label="Contact Mayport"/></main>}
