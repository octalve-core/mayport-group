import { locationsData } from "../data";
export function LocationsExpertise() {
  return (
    <section className="section feature-section alt">
      <div className="shell">
        <p className="eyebrow">Expertise</p>
        <h2>Specialist knowledge. Practical delivery.</h2>
        <div className="item-grid">
          {locationsData.expertise.map((x, i) => (
            <div key={x}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <b>{x}</b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
