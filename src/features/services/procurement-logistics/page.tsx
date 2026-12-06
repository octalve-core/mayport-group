import { procurementLogisticsData } from "./data";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";
export function ProcurementLogisticsPage(){return <main className="mp05-page" data-page="procurement-logistics"><CorporateIntro eyebrow={procurementLogisticsData.eyebrow} title={procurementLogisticsData.title} summary={procurementLogisticsData.summary} tone="rust" /><EditorialContent/></main>}
