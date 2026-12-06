import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function LocationsPage() {
  return (
    <main className="mp05-page" data-page={"projects/locations"}>
      <CorporateIntro eyebrow={"Projects"} title={"Operational locations"} summary={"Coordinate site access, logistics and mobilisation through the appropriate Mayport team."} tone={"rust"} />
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
