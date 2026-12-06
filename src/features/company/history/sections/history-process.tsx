import { historyData } from "../data";
import { HistoryProcessStep } from "../components/history-process-step";
export function HistoryProcess() {
  return (
    <section className="section process-section">
      <div className="shell">
        <p className="eyebrow">Our process</p>
        <h2>A clear route to reliable outcomes.</h2>
        <ol>
          {historyData.process.map((x, i) => (
            <HistoryProcessStep title={x} index={i} key={x} />
          ))}
        </ol>
      </div>
    </section>
  );
}
