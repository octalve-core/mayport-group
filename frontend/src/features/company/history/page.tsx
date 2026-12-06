import { historyData } from "./data";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";
export function HistoryPage(){return <main className="mp05-page" data-page="history"><CorporateIntro eyebrow={historyData.eyebrow} title={historyData.title} summary={historyData.summary} tone="rust" /><EditorialContent/><ClosingSection title="Connect with Mayport." text="Find the right information or discuss your requirements with our team." href="/contact" label="Contact Mayport"/></main>}
