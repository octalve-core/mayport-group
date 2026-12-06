import Link from "next/link";
import { historyData } from "../data";
export function HistoryHero() {
  return (
    <section
      className="inner-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.18),rgba(2,17,32,.72)),url(" +
          historyData.hero +
          ")",
      }}
    >
      <div className="shell">
        <p>{historyData.eyebrow}</p>
        <Link href="#page-overview">Explore ↓</Link>
      </div>
    </section>
  );
}
