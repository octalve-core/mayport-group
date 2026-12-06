import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function LocalContentPage() {
  return (
    <main className="mp05-page" data-page={"sustainability/local-content"}>
      <CorporateIntro eyebrow={"Sustainability"} title={"Local content"} summary={"Explore how local capability, supplier participation and competence development relate to Mayport’s operating approach."} tone={"rust"} />
      <EditorialContent />
      <ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"rust"}
      />
    </main>
  );
}
