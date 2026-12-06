import { policiesData } from "./data";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";
export function PoliciesPage(){return <main className="mp05-page" data-page="policies"><CorporateIntro eyebrow={policiesData.eyebrow} title={policiesData.title} summary={"Explore Mayport’s corporate policy areas and request current approved documents."} tone="plum" /><EditorialContent/><ClosingSection title="Connect with Mayport." text="Find the right information or discuss your requirements with our team." href="/contact" label="Contact Mayport"/></main>}
