import { locationsData } from "../data";
import { LocationsCapabilityCard } from "../components/locations-capability-card";
export function LocationsCapabilities() {
  return (
    <section className="section feature-section">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h2>What Mayport brings to the work.</h2>
        <div className="feature-grid">
          {locationsData.capabilities.map((x, i) => (
            <LocationsCapabilityCard title={x} index={i} key={x} />
          ))}
        </div>
      </div>
    </section>
  );
}
