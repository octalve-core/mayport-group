import { locationsData } from "../data";
import { LocationsProcessStep } from "../components/locations-process-step";
export function LocationsProcess() {
  return (
    <section className="section process-section">
      <div className="shell">
        <p className="eyebrow">Our process</p>
        <h2>A clear route to reliable outcomes.</h2>
        <ol>
          {locationsData.process.map((x, i) => (
            <LocationsProcessStep title={x} index={i} key={x} />
          ))}
        </ol>
      </div>
    </section>
  );
}
