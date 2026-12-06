import {PublishedCollection} from "@/src/components/shared/published-content";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function ProjectsPage() {
  return (
    <main className="mp05-page" data-page={"projects/overview"}>
      <CorporateIntro eyebrow={"Projects"} title={"Projects"} summary={"From scope definition to documented handover, explore Mayport’s approach to project delivery."} tone={"navy"} />
      <EditorialContent />
      <PublishedCollection kind="project" title="Published projects"/><ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"navy"}
      />
    </main>
  );
}
