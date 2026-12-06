import { ValuesHero } from "./sections/values-hero";
import { ValuesOverview } from "./sections/values-overview";
import { ValuesCapabilities } from "./sections/values-capabilities";
import { ValuesExpertise } from "./sections/values-expertise";
import { ValuesSafety } from "./sections/values-safety";
import { ValuesProcess } from "./sections/values-process";
import { ValuesCta } from "./sections/values-cta";
export function ValuesPage() {
  return (
    <main className="page-layout-1">
      <ValuesHero />
      <ValuesOverview />
      <ValuesCapabilities />
      <ValuesExpertise />
      <ValuesSafety />
      <ValuesProcess />
      <ValuesCta />
    </main>
  );
}
