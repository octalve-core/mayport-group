import { valuesData } from "../data";
export function ValuesOverview() {
  return (
    <section id="page-overview" className="title-stage section">
      <div className="shell">
        <h1 style={{ backgroundImage: "url(" + valuesData.hero + ")" }}>
          {valuesData.title}
        </h1>
        <p>{valuesData.summary}</p>
      </div>
    </section>
  );
}
