import { OverviewPanel } from "../components/overview-panel";

export function Certifications() {
  return (
    <OverviewPanel
      id="certifications"
      title="Certifications"
      description="We recognise that regulatory compliance, technical competence and reliable documentation are fundamental to the confidence clients place in a service partner. Our approach puts applicable requirements and quality assurance at the heart of project preparation."
      statement="Connect with our team to discuss the relevant licences, technical records and supplier qualification requirements for your engagement."
      href="/who-we-are/certifications"
      label="Explore our certifications"
      primary="forest"
      secondary="green"
      reverse
      image="/header/whoweare/certifications.webp"
    />
  );
}
