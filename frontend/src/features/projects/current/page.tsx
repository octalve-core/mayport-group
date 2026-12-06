import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function CurrentPage() {
  return (
    <main className="mp05-page" data-page={"projects/current"}>
      <CorporateIntro eyebrow={"Projects"} title={"Current projects"} summary={"Find the appropriate route for enquiries about ongoing project engagements."} tone={"teal"} />
      <EditorialContent />
      <ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"teal"}
      />
    </main>
  );
}
