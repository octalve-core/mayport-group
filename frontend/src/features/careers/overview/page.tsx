import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function CareersPage() {
  return (
    <main className="mp05-page" data-page={"careers/overview"}>
      <CorporateIntro eyebrow={"Careers"} title={"Careers"} summary={"Explore professional, technical and early-career routes across Mayport’s energy and industrial service disciplines."} tone={"teal"} />
      <EditorialContent />
      <ClosingSection
        title={"Explore your next step."}
        text={"Review career information and use the approved enquiry channels."}
        href={"/careers/apply"}
        label={"Application guidance"}
        tone={"teal"}
      />
    </main>
  );
}
