import Link from "next/link";
const stories = [
  {
    type: "Company",
    title: "Mayport strengthens its platform for safe, accountable delivery",
  },
  {
    type: "Operations",
    title: "Building local capability across the energy services value chain",
  },
  {
    type: "Insight",
    title: "Why integrated technical services support operational continuity",
  },
];
export function HomeNews() {
  return (
    <section className="section newsroom">
      <div className="shell">
        <div className="section-head">
          <div>
            <p className="eyebrow">Media</p>
            <h2>Latest from Mayport</h2>
          </div>
          <Link className="text-link" href="/media">
            Visit the newsroom →
          </Link>
        </div>
        <div className="news-grid">
          {stories.map((story, i) => (
            <Link href="/media" className="news" key={story.title}>
              <div className={`news-visual nv-${i + 1}`}>
                <span>{story.type}</span>
              </div>
              <small>Company update</small>
              <h3>{story.title}</h3>
              <b>Read story →</b>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
