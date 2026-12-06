export function AuditModuleCard({ title }: { title: string }) {
  return (
    <article>
      <h2>{title}</h2>
      <p>Open the controlled audit workflow.</p>
      <button type="button">Open module →</button>
    </article>
  );
}
