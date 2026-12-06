import Link from "next/link";
import { policiesData } from "../data";
export function PoliciesHero() {
  return (
    <section
      className="inner-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.18),rgba(2,17,32,.72)),url(" +
          policiesData.hero +
          ")",
      }}
    >
      <div className="shell">
        <p>{policiesData.eyebrow}</p>
        <Link href="#page-overview">Explore ↓</Link>
      </div>
    </section>
  );
}
