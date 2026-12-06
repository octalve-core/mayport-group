export function CertificationsProcessStep({
  title,
  index,
}: {
  title: string;
  index: number;
}) {
  return (
    <li>
      <strong>{String(index + 1).padStart(2, "0")}</strong>
      <span>{title}</span>
    </li>
  );
}
