import Link from "next/link";
export function HomeIntroduction() {
  return (
    <section className="statement section">
      <div className="shell statement-grid">
        <p className="eyebrow light">Who we are</p>
        <div>
          <h2>Built for demanding operations. Driven by dependable people.</h2>
          <p className="lead">
            Mayport is an integrated upstream and downstream oil and gas
            services company with capability across construction, marine
            operations, offshore fabrication, calibration and technical support.
          </p>
          <Link className="text-link" href="/who-we-are">
            Discover Mayport →
          </Link>
        </div>
      </div>
    </section>
  );
}
