import { ContactHero } from "./sections/overview-hero";
import { ContactOverview } from "./sections/overview-overview";
import { ContactCapabilities } from "./sections/overview-capabilities";
import { ContactExpertise } from "./sections/overview-expertise";
import { ContactSafety } from "./sections/overview-safety";
import { ContactProcess } from "./sections/overview-process";
import { ContactCta } from "./sections/overview-cta";
export function ContactPage() {
  return (
    <main className="page-layout-3">
      <ContactHero />
      <ContactOverview />
      <ContactCapabilities />
      <ContactExpertise />
      <ContactSafety />
      <ContactProcess />
      <ContactCta />
    </main>
  );
}
