import { certificationsData } from "./data";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";
export function CertificationsPage(){return <main className="mp05-page" data-page="certifications"><CorporateIntro eyebrow={certificationsData.eyebrow} title={certificationsData.title} summary={"Find out how to request applicable corporate registrations, regulatory licences and competence documentation."} tone="navy" /><EditorialContent/><ClosingSection title="Connect with Mayport." text="Find the right information or discuss your requirements with our team." href="/contact" label="Contact Mayport"/></main>}
