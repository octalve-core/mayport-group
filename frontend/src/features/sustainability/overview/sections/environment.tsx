import { SustainabilityPanel } from "../components/sustainability-panel";

export function Environment() {
  return (
    <SustainabilityPanel
      id="environment"
      topic="Environment"
      title="Protecting the environment"
      description="Responsible service delivery means considering environmental impacts before work begins. Our priorities include pollution prevention, careful resource use, appropriate waste handling and readiness to respond to environmental incidents. We aim to reduce avoidable impacts through sound planning, clear controls and compliance with applicable requirements."
      icon="/images/sustainability/overview/environment.svg"
      href="/sustainability/environment"
      label="Explore our environmental approach"
    />
  );
}
