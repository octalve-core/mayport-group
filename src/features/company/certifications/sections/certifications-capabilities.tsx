import { certificationsData } from "../data";
import { CertificationsCapabilityCard } from "../components/certifications-capability-card";
export function CertificationsCapabilities() {
  return (
    <section className="section feature-section">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h2>What Mayport brings to the work.</h2>
        <div className="feature-grid">
          {certificationsData.capabilities.map((x, i) => (
            <CertificationsCapabilityCard title={x} index={i} key={x} />
          ))}
        </div>
      </div>
    </section>
  );
}
