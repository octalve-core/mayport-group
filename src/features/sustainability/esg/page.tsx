import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function EsgPage() {
  return (
    <main className="mp05-page" data-page={"sustainability/esg"}>
      <CorporateIntro eyebrow={"Sustainability"} title={"ESG commitments"} summary={"Environmental, social and governance considerations provide a framework for responsible business decisions."} tone={"navy"} />
      <EditorialContent />
      <ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"navy"}
      />
    </main>
  );
}
