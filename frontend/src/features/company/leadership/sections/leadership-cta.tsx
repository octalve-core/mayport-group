import Link from "next/link";
export function LeadershipCta() {
  return (
    <section className="page-cta section">
      <div className="shell">
        <p className="eyebrow light">Work with Mayport</p>
        <h2>Start a conversation with our team.</h2>
        <Link href="/contact">Contact Mayport →</Link>
      </div>
    </section>
  );
}
