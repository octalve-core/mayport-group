import { certificationsData } from "../data";
export function CertificationsOverview() {
  return (
    <section id="page-overview" className="title-stage section">
      <div className="shell">
        <h1 style={{ backgroundImage: "url(" + certificationsData.hero + ")" }}>
          {certificationsData.title}
        </h1>
        <p>{certificationsData.summary}</p>
      </div>
    </section>
  );
}
