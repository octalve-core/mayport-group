import { VisionMissionValues } from "./vision-mission-values";
import { OurLeadership } from "./our-leadership";
import { OurHistory } from "./our-history";
import { Certifications } from "./certifications";
import { CorporatePolicies } from "./corporate-policies";
import { OurLocations } from "./our-locations";
import { ContactUs } from "./contact-us";

export function EditorialContent() {
  return (
    <div data-company-overview className="mx-auto grid w-[min(90%,86.5rem)] gap-[clamp(2.75rem,5vw,5.5rem)] py-[clamp(2.75rem,5vw,5.5rem)] xl:w-[min(81%,86.5rem)]">
      <VisionMissionValues />
      <OurLeadership />
      <OurHistory />
      <Certifications />
      <CorporatePolicies />
      <OurLocations />
      <ContactUs />
    </div>
  );
}
