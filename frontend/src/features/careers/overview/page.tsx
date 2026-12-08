import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";

import {CareersCta} from "./components/careers-cta";
export function CareersPage() {
  return (
    <main className="mp05-page" data-page={"careers/overview"}>
      <CorporateIntro eyebrow={"Careers"} title={"Careers"} summary={"Explore professional, technical and early-career routes across Mayport’s energy and industrial service disciplines."} tone={"teal"} />
      <EditorialContent />
      <CareersCta/>
    </main>
  );
}
