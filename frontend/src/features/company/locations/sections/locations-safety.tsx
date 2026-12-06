import { locationsData } from "../data";
export function LocationsSafety() {
  return (
    <section className="section safety-band">
      <div className="shell">
        <p className="eyebrow light">Safety and quality</p>
        <h2>Controlled from planning to completion.</h2>
        <ul>
          {locationsData.safety.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
