import { historyData } from "../data";
import { HistoryCapabilityCard } from "../components/history-capability-card";
export function HistoryCapabilities() {
  return (
    <section className="section feature-section">
      <div className="shell">
        <p className="eyebrow">Capabilities</p>
        <h2>What Mayport brings to the work.</h2>
        <div className="feature-grid">
          {historyData.capabilities.map((x, i) => (
            <HistoryCapabilityCard title={x} index={i} key={x} />
          ))}
        </div>
      </div>
    </section>
  );
}
