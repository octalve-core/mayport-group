import Link from "next/link";
import {InnerPageHero} from "./inner-page-hero";
export function InformationPage({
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
      <InnerPageHero title={title} summary={intro}/>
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
