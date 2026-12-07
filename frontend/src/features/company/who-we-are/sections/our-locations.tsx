import {companyContact} from "../../contact-details";
import {OverviewPanel} from "../components/overview-panel";
export function OurLocations(){return <OverviewPanel
  id="our-locations"
  title="Our locations"
  description="Headquartered in Victoria Island, Lagos, Mayport serves the needs of the energy industry through onshore and offshore service disciplines. Our Lagos office is a point of contact for business enquiries and client engagements."
  statement={"Head office: "+companyContact.address+"."}
  href="/who-we-are/locations"
  label="Find our office"
  primary="navy"
  secondary="ocean"
  image="/header/whoweare/locations.webp"
  reverse/>;}
