import { leaders } from "../data";
import { LeadershipCard } from "../components/leadership-card";
export function LeadershipGrid() {
  return (
    <section id="leadership-team" className="leadership-section section">
      <div className="shell">
        <p className="eyebrow light">Board and executive leadership</p>
        <h2>
          Guided by purpose.
          <br />
          Accountable for delivery.
        </h2>
        <div className="leadership-grid">
          {leaders.map((leader) => (
            <LeadershipCard leader={leader} key={leader.slug} />
          ))}
        </div>
      </div>
    </section>
  );
}
