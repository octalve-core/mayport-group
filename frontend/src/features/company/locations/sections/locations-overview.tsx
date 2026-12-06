import { locationsData } from "../data";
export function LocationsOverview() {
  return (
    <section id="page-overview" className="title-stage section">
      <div className="shell">
        <h1 style={{ backgroundImage: "url(" + locationsData.hero + ")" }}>
          {locationsData.title}
        </h1>
        <p>{locationsData.summary}</p>
      </div>
    </section>
  );
}
