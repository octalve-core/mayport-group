import Link from "next/link";

export function HomeAssurance() {
  return <section className="mp-editorial mp-teal-band"><div className="shell">
    <div className="mp-editorial-heading"><p className="mp-kicker">How we work</p><h2>Safety is not a statement. It is how we operate.</h2>
      <p>Every decision begins with protecting our people, clients, host communities and the environments in which we work.</p>
      <Link className="mp-arrow" href="/sustainability/health-safety">Our HSE approach →</Link>
    </div>
    <div className="mp-principles">{["Accountable leadership","Quality-led execution","Responsible operations","Local capability development"].map((text,i) => <div key={text}><strong>{String(i+1).padStart(2,"0")}</strong><span>{text}</span></div>)}</div>
  </div></section>;
}
