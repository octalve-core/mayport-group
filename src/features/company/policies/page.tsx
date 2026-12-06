import { PoliciesHero } from "./sections/policies-hero";
import { PoliciesOverview } from "./sections/policies-overview";
import { PoliciesCapabilities } from "./sections/policies-capabilities";
import { PoliciesExpertise } from "./sections/policies-expertise";
import { PoliciesSafety } from "./sections/policies-safety";
import { PoliciesProcess } from "./sections/policies-process";
import { PoliciesCta } from "./sections/policies-cta";
export function PoliciesPage() {
  return (
    <main className="page-layout-4">
      <PoliciesHero />
      <PoliciesOverview />
      <PoliciesCapabilities />
      <PoliciesExpertise />
      <PoliciesSafety />
      <PoliciesProcess />
      <PoliciesCta />
    </main>
  );
}
