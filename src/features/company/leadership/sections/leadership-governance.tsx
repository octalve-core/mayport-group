export function LeadershipGovernance() {
  return (
    <section className="section governance-section">
      <div className="shell editorial-grid">
        <p className="eyebrow">Governance</p>
        <div>
          <h2>Company interest above individual control.</h2>
          <p>
            Mayport’s governance model is being structured around defined
            responsibility, traceable approvals, institutional ownership and
            clear accountability across corporate and digital operations.
          </p>
          <div className="item-grid">
            {[
              "Strategic oversight",
              "Responsible decision-making",
              "Transparent accountability",
              "Business continuity",
            ].map((item, index) => (
              <div key={item}>
                <span>0{index + 1}</span>
                <b>{item}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
