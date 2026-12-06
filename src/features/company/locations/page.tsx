import { LocationsHero } from "./sections/locations-hero";
import { LocationsOverview } from "./sections/locations-overview";
import { LocationsCapabilities } from "./sections/locations-capabilities";
import { LocationsExpertise } from "./sections/locations-expertise";
import { LocationsSafety } from "./sections/locations-safety";
import { LocationsProcess } from "./sections/locations-process";
import { LocationsCta } from "./sections/locations-cta";
export function LocationsPage() {
  return (
    <main className="page-layout-3">
      <LocationsHero />
      <LocationsOverview />
      <LocationsCapabilities />
      <LocationsExpertise />
      <LocationsSafety />
      <LocationsProcess />
      <LocationsCta />
    </main>
  );
}
