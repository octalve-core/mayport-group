import { valuesData } from "../data";
import { ValuesCapabilityCard } from "../components/values-capability-card";
export function ValuesCapabilities() {
  return (
    <section className="section feature-section">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h2>What Mayport brings to the work.</h2>
        <div className="feature-grid">
          {valuesData.capabilities.map((x, i) => (
            <ValuesCapabilityCard title={x} index={i} key={x} />
          ))}
        </div>
      </div>
    </section>
  );
}
