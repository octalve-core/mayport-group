import Link from "next/link";
import { certificationsData } from "../data";
export function CertificationsHero() {
  return (
    <section
      className="inner-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.18),rgba(2,17,32,.72)),url(" +
          certificationsData.hero +
          ")",
      }}
    >
      <div className="shell">
        <p>{certificationsData.eyebrow}</p>
        <Link href="#page-overview">Explore ↓</Link>
      </div>
    </section>
  );
}
