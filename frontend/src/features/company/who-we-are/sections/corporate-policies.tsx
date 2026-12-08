import { OverviewPanel } from "../components/overview-panel";

export function CorporatePolicies() {
  return (
    <OverviewPanel
      id="corporate-policies"
      title="Corporate policies"
      description="Our corporate policies guide how we conduct business, manage risk and work with employees, contractors and partners. They reflect our commitment to ethical conduct, health, safety, security, environmental responsibility and fair labour practices."
      statement="Responsible operations begin with clear standards, respect for people and accountability for the way we deliver."
      href="/who-we-are/policies"
      label="Read our corporate policies"
      primary="burgundy"
      secondary="navy"
      image="/header/sustainability/health-safety.webp"
    />
  );
}
