import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function DocumentsPage() {
  return (
    <main className="mp05-page" data-page={"media/documents"}>
      <CorporateIntro eyebrow={"Media"} title={"Corporate documents"} summary={"Find the appropriate route to request approved corporate information and supporting documents."} tone={"navy"} />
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
