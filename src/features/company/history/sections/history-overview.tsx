import { historyData } from "../data";
export function HistoryOverview() {
  return (
    <section id="page-overview" className="title-stage section">
      <div className="shell">
        <h1 style={{ backgroundImage: "url(" + historyData.hero + ")" }}>
          {historyData.title}
        </h1>
        <p>{historyData.summary}</p>
      </div>
    </section>
  );
}
