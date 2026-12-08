import {PublishedCollection} from "@/src/components/shared/published-content";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";

import { ProjectEnquiry } from "./sections/project-enquiry";

export function ProjectsPage() {
  return (
    <main className="mp05-page" data-page={"projects/overview"}>
      <CorporateIntro eyebrow={"Projects"} title={"Projects"} summary={"From scope definition to documented handover, explore Mayport’s approach to project delivery."} tone={"navy"} />
      <EditorialContent />
      <PublishedCollection kind="project" title="Published projects"/><ProjectEnquiry />
    </main>
  );
}
