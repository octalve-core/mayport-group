export function CertificationsCapabilityCard({
  title,
  index,
}: {
  title: string;
  index: number;
}) {
  return (
    <article className="feature-card">
      <span>{String(index + 1).padStart(2, "0")}</span>
      <h3>{title}</h3>
      <p>Delivered through Mayport’s controlled quality and HSE systems.</p>
    </article>
  );
}
