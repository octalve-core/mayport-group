import Link from "next/link";
import { valuesData } from "../data";
export function ValuesHero() {
  return (
    <section
      className="inner-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.18),rgba(2,17,32,.72)),url(" +
          valuesData.hero +
          ")",
      }}
    >
      <div className="shell">
        <p>{valuesData.eyebrow}</p>
        <Link href="#page-overview">Explore ↓</Link>
      </div>
    </section>
  );
}
