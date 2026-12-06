import {PublishedCollection} from "@/src/components/shared/published-content";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function OpeningsPage() {
  return (
    <main className="mp05-page" data-page={"careers/openings"}>
      <CorporateIntro eyebrow={"Careers"} title={"Current openings"} summary={"Review authorised job opportunities and the requirements attached to each role."} tone={"navy"} />
      <EditorialContent />
      <PublishedCollection kind="vacancy" title="Current published vacancies"/><ClosingSection
        title={"Explore your next step."}
        text={"Review career information and use the approved enquiry channels."}
        href={"/careers/apply"}
        label={"Application guidance"}
        tone={"navy"}
      />
    </main>
  );
}
