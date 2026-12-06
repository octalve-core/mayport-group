import { whoWeAreData } from "../data";
export function WhoWeAreHero() {
  return (
    <section
      className="inner-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.25),rgba(2,17,32,.68)),url(" +
          whoWeAreData.hero +
          ")",
      }}
    >
      <div className="shell">
        <p>{whoWeAreData.eyebrow}</p>
        <span>Explore ↓</span>
      </div>
    </section>
  );
}
