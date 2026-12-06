import { contactData } from "../data";
import { ContactCapabilityCard } from "../components/overview-capability-card";
export function ContactCapabilities() {
  return (
    <section className="section feature-section">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h2>What Mayport brings to the work.</h2>
        <div className="feature-grid">
          {contactData.capabilities.map((x, i) => (
            <ContactCapabilityCard title={x} index={i} key={x} />
          ))}
        </div>
      </div>
    </section>
  );
}
