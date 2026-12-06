import Link from "next/link";
export function HomeAssurance() {
  return (
    <section className="section impact">
      <div className="shell">
        <p className="eyebrow light">How we work</p>
        <div className="impact-head">
          <h2>
            Safety is not a statement.
            <br />
            It is how we operate.
          </h2>
          <p>
            Every decision begins with protecting our people, clients, host
            communities and the environments in which we work.
          </p>
        </div>
        <div className="facts">
          {[
            "Accountable leadership",
            "Quality-led execution",
            "Responsible operations",
            "Local capability development",
          ].map((x, i) => (
            <div key={x}>
              <strong>0{i + 1}</strong>
              <span>{x}</span>
            </div>
          ))}
        </div>
        <Link className="impact-link" href="/sustainability/health-safety">
          Our HSE approach →
        </Link>
      </div>
    </section>
  );
}
