import { OverviewPanel } from "../components/overview-panel";

export function OurLocations() {
  return (
    <OverviewPanel
      id="our-locations"
      title="Our locations"
      description="Our head office in Victoria Island, Lagos, connects clients with Mayport’s energy, engineering, marine and industrial service capabilities. It is the starting point for commercial enquiries, project discussions and business partnerships."
      statement="Head office: 33 Kofo Abayomi Street, Victoria Island, Lagos, Nigeria."
      href="/who-we-are/locations"
      label="Find our office"
      primary="navy"
      secondary="ocean"
      reverse
      image="/header/whoweare/locations.webp"
    />
  );
}
