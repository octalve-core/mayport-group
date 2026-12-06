import { auditData } from "../data";
import { AuditModuleCard } from "../components/audit-module-card";
export function AuditOverview() {
  return (
    <main className="dashboard">
      <div className="dash-title">
        <p className="eyebrow">Administration</p>
        <h1>{auditData.title}</h1>
        <p>{auditData.description}</p>
      </div>
      <div className="module-grid">
        {auditData.items.map((item) => (
          <AuditModuleCard title={item} key={item} />
        ))}
      </div>
    </main>
  );
}
