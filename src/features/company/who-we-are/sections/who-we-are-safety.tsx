import { whoWeAreData } from "../data";
export function WhoWeAreSafety() {
  return (
    <section className="section safety-band">
      <div className="shell">
        <p className="eyebrow light">Safety and quality</p>
        <h2>Controlled from planning to completion.</h2>
        <ul>
          {whoWeAreData.safety.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
