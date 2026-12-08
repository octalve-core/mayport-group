import { SustainabilityPanel } from "../components/sustainability-panel";

export function EsgCommitments() {
  return (
    <SustainabilityPanel
      id="esg"
      topic="ESG commitments"
      title="Accountability that builds trust"
      description="Environmental, social and governance considerations inform how we aim to deliver lasting value. Our corporate policies set expectations for responsible operations, respect for human rights, fair labour practices and ethical business conduct. We are committed to clear accountability, compliance and continuous improvement as our business develops."
      icon="/images/sustainability/overview/esg.svg"
      href="/sustainability/esg"
      label="Explore our ESG commitments"
      dark
      policyLink
    />
  );
}
