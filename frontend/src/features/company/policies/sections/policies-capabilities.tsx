import { policiesData } from "../data";
import { PoliciesCapabilityCard } from "../components/policies-capability-card";
export function PoliciesCapabilities() {
  return (
    <section className="section feature-section">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h2>What Mayport brings to the work.</h2>
        <div className="feature-grid">
          {policiesData.capabilities.map((x, i) => (
            <PoliciesCapabilityCard title={x} index={i} key={x} />
          ))}
        </div>
      </div>
    </section>
  );
}
