import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function EnvironmentPage() {
  return (
    <main className="mp05-page" data-page={"sustainability/environment"}>
      <CorporateIntro eyebrow={"Sustainability"} title={"Environment"} summary={"Environmental considerations belong in the planning, execution and review of industrial work."} tone={"forest"} />
      <EditorialContent />
      <ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"forest"}
      />
    </main>
  );
}
