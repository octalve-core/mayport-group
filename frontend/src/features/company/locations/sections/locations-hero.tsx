import Link from "next/link";
import { locationsData } from "../data";
export function LocationsHero() {
  return (
    <section
      className="inner-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.18),rgba(2,17,32,.72)),url(" +
          locationsData.hero +
          ")",
      }}
    >
      <div className="shell">
        <p>{locationsData.eyebrow}</p>
        <Link href="#page-overview">Explore ↓</Link>
      </div>
    </section>
  );
}
