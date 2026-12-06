import { certificationsData } from "../data";
import { CertificationsProcessStep } from "../components/certifications-process-step";
export function CertificationsProcess() {
  return (
    <section className="section process-section">
      <div className="shell">
        <p className="eyebrow">Our process</p>
        <h2>A clear route to reliable outcomes.</h2>
        <ol>
          {certificationsData.process.map((x, i) => (
            <CertificationsProcessStep title={x} index={i} key={x} />
          ))}
        </ol>
      </div>
    </section>
  );
}
