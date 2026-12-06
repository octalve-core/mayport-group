import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function CommunityImpactPage() {
  return (
    <main className="mp05-page" data-page={"sustainability/community-impact"}>
      <CorporateIntro eyebrow={"Sustainability"} title={"Community impact"} summary={"Responsible operations consider the people and communities affected by project activity."} tone={"plum"} />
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
