import {PublishedCollection} from "@/src/components/shared/published-content";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function PressReleasesPage() {
  return (
    <main className="mp05-page" data-page={"media/press-releases"}>
      <CorporateIntro eyebrow={"Media"} title={"Press releases"} summary={"Access authorised company announcements and direct media enquiries to Mayport."} tone={"plum"} />
      <EditorialContent />
      <PublishedCollection kind="news" title="Latest approved announcements"/><ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"plum"}
      />
    </main>
  );
}
