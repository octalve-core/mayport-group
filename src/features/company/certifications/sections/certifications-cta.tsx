import Link from "next/link";
export function CertificationsCta() {
  return (
    <section className="page-cta section">
      <div className="shell">
        <p className="eyebrow light">Next step</p>
        <h2>Let’s move your requirement forward.</h2>
        <Link href="/contact">Contact Mayport →</Link>
      </div>
    </section>
  );
}
