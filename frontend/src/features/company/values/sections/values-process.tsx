import { valuesData } from "../data";
import { ValuesProcessStep } from "../components/values-process-step";
export function ValuesProcess() {
  return (
    <section className="section process-section">
      <div className="shell">
        <p className="eyebrow">Our process</p>
        <h2>A clear route to reliable outcomes.</h2>
        <ol>
          {valuesData.process.map((x, i) => (
            <ValuesProcessStep title={x} index={i} key={x} />
          ))}
        </ol>
      </div>
    </section>
  );
}
