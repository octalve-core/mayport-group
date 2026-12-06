import { contactData } from "../data";
export function ContactOverview() {
  return (
    <section className="title-stage section">
      <div className="shell">
        <h1>{contactData.title}</h1>
        <p>{contactData.summary}</p>
      </div>
    </section>
  );
}
