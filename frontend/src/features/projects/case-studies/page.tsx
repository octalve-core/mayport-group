import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function CaseStudiesPage() {
  return (
    <main className="mp05-page" data-page={"projects/case-studies"}>
      <CorporateIntro eyebrow={"Projects"} title={"Project case studies"} summary={"Understand the project evidence and outcomes that form a meaningful case study."} tone={"plum"} />
      <EditorialContent />
      <ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"plum"}
      />
    </main>
  );
}
