import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function CompletedPage() {
  return (
    <main className="mp05-page" data-page={"projects/completed"}>
      <CorporateIntro eyebrow={"Projects"} title={"Completed projects"} summary={"Explore how completed work is documented and request relevant project records."} tone={"navy"} />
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
