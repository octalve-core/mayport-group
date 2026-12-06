import { whoWeAreData } from "./data";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";
export function WhoWeArePage(){return <main className="mp05-page" data-page="who-we-are"><CorporateIntro eyebrow={whoWeAreData.eyebrow} title={whoWeAreData.title} summary={whoWeAreData.summary} tone="navy" image="/images/company/mayport-introduction.png"/><EditorialContent/><ClosingSection title="Connect with Mayport." text="Find the right information or discuss your requirements with our team." href="/contact" label="Contact Mayport"/></main>}
