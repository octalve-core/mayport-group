import Link from "next/link";
export function InformationPage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: { title: string; body: string }[];
}) {
  return (
    <main>
      <section className="info-hero section">
        <div className="shell">
          <p className="eyebrow light">{eyebrow}</p>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="shell info-content">
          {sections.map((x) => (
            <article key={x.title}>
              <h2>{x.title}</h2>
              <p>{x.body}</p>
            </article>
          ))}
          <Link className="text-link" href="/contact">
            Contact Mayport →
          </Link>
        </div>
      </section>
    </main>
  );
}
