import { WhoWeAreHero } from "./sections/who-we-are-hero";
import { WhoWeAreOverview } from "./sections/who-we-are-overview";
import { WhoWeAreCapabilities } from "./sections/who-we-are-capabilities";
import { WhoWeAreExpertise } from "./sections/who-we-are-expertise";
import { WhoWeAreSafety } from "./sections/who-we-are-safety";
import { WhoWeAreProcess } from "./sections/who-we-are-process";
import { WhoWeAreCta } from "./sections/who-we-are-cta";
export function WhoWeArePage() {
  return (
    <main className="page-layout-2">
      <WhoWeAreHero />
      <WhoWeAreOverview />
      <WhoWeAreCapabilities />
      <WhoWeAreExpertise />
      <WhoWeAreSafety />
      <WhoWeAreProcess />
      <WhoWeAreCta />
    </main>
  );
}
