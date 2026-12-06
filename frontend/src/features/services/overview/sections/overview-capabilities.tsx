import Link from "next/link";
import { servicePortfolio } from "../data";
export function ServicesCapabilities() {
  return <section className="mp-editorial mp-paper-band"><div className="shell">
    <div className="mp-editorial-heading"><p className="mp-kicker">Our capabilities</p><h2>Explore the work we do.</h2><p>Specialist disciplines connected through one delivery structure.</p></div>
    <div className="mp-portfolio">{servicePortfolio.map((item,index)=><article key={item.href} className="mp-portfolio-card"><p className="mp-kicker">{String(index+1).padStart(2,"0")} / Services</p><h3>{item.title}</h3><p>{item.text}</p><Link href={item.href} className="mp-arrow">Explore {item.title.toLowerCase()} →</Link></article>)}</div>
  </div></section>;
}
