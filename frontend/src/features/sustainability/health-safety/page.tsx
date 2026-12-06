import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function HealthSafetyPage() {
  return (
    <main className="mp05-page" data-page={"sustainability/health-safety"}>
      <CorporateIntro eyebrow={"Sustainability"} title={"Health and safety"} summary={"Safety starts with identifying hazards, planning controls and involving the people responsible for the work."} tone={"teal"} />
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
