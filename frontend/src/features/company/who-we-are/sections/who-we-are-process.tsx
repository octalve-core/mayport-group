import { whoWeAreData } from "../data";
import { WhoWeAreProcessStep } from "../components/who-we-are-process-step";
export function WhoWeAreProcess() {
  return (
    <section className="section process-section">
      <div className="shell">
        <p className="eyebrow">Our process</p>
        <h2>A clear route to reliable outcomes.</h2>
        <ol>
          {whoWeAreData.process.map((x, i) => (
            <WhoWeAreProcessStep title={x} index={i} key={x} />
          ))}
        </ol>
      </div>
    </section>
  );
}
