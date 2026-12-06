import { policiesData } from "../data";
export function PoliciesOverview() {
  return (
    <section id="page-overview" className="title-stage section">
      <div className="shell">
        <h1 style={{ backgroundImage: "url(" + policiesData.hero + ")" }}>
          {policiesData.title}
        </h1>
        <p>{policiesData.summary}</p>
      </div>
    </section>
  );
}
