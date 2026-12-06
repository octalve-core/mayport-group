import { whoWeAreData } from "../data";
export function WhoWeAreOverview() {
  return (
    <section className="title-stage section">
      <div className="shell">
        <h1>{whoWeAreData.title}</h1>
        <p>{whoWeAreData.summary}</p>
      </div>
    </section>
  );
}
