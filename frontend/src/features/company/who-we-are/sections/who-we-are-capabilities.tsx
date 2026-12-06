import { whoWeAreData } from "../data";
import { WhoWeAreCapabilityCard } from "../components/who-we-are-capability-card";
export function WhoWeAreCapabilities() {
  return (
    <section className="section feature-section">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h2>What Mayport brings to the work.</h2>
        <div className="feature-grid">
          {whoWeAreData.capabilities.map((x, i) => (
            <WhoWeAreCapabilityCard title={x} index={i} key={x} />
          ))}
        </div>
      </div>
    </section>
  );
}
