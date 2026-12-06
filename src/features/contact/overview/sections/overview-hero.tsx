import { contactData } from "../data";
export function ContactHero() {
  return (
    <section
      className="inner-hero"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(2,17,32,.25),rgba(2,17,32,.68)),url(" +
          contactData.hero +
          ")",
      }}
    >
      <div className="shell">
        <p>{contactData.eyebrow}</p>
        <span>Explore ↓</span>
      </div>
    </section>
  );
}
