import { contactData } from "../data";
import { ContactProcessStep } from "../components/overview-process-step";
export function ContactProcess() {
  return (
    <section className="section process-section">
      <div className="shell">
        <p className="eyebrow">Our process</p>
        <h2>A clear route to reliable outcomes.</h2>
        <ol>
          {contactData.process.map((x, i) => (
            <ContactProcessStep title={x} index={i} key={x} />
          ))}
        </ol>
      </div>
    </section>
  );
}
