import { CertificationsHero } from "./sections/certifications-hero";
import { CertificationsOverview } from "./sections/certifications-overview";
import { CertificationsCapabilities } from "./sections/certifications-capabilities";
import { CertificationsExpertise } from "./sections/certifications-expertise";
import { CertificationsSafety } from "./sections/certifications-safety";
import { CertificationsProcess } from "./sections/certifications-process";
import { CertificationsCta } from "./sections/certifications-cta";
export function CertificationsPage() {
  return (
    <main className="page-layout-4">
      <CertificationsHero />
      <CertificationsOverview />
      <CertificationsCapabilities />
      <CertificationsExpertise />
      <CertificationsSafety />
      <CertificationsProcess />
      <CertificationsCta />
    </main>
  );
}
