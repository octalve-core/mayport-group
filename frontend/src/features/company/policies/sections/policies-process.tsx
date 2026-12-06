import { policiesData } from "../data";
import { PoliciesProcessStep } from "../components/policies-process-step";
export function PoliciesProcess() {
  return (
    <section className="section process-section">
      <div className="shell">
        <p className="eyebrow">Our process</p>
        <h2>A clear route to reliable outcomes.</h2>
        <ol>
          {policiesData.process.map((x, i) => (
            <PoliciesProcessStep title={x} index={i} key={x} />
          ))}
        </ol>
      </div>
    </section>
  );
}
