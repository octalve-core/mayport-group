import { calibrationTechnicalData } from "./data";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";
export function CalibrationTechnicalPage(){return <main className="mp05-page" data-page="calibration-technical"><CorporateIntro eyebrow={calibrationTechnicalData.eyebrow} title={calibrationTechnicalData.title} summary={calibrationTechnicalData.summary} tone="forest" image="/images/home/digital-operations.png"/><EditorialContent/></main>}
