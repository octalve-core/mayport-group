import Link from "next/link";
export function LeadershipHero() {
  return (
    <section
      className="inner-hero leadership-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.18),rgba(2,17,32,.7)),url('/images/company/mayport-introduction.png')",
      }}
    >
      <div className="shell">
        <p>Who we are</p>
        <Link href="#leadership-team">Explore leadership ↓</Link>
      </div>
    </section>
  );
}
