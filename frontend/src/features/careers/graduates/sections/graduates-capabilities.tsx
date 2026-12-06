import Link from "next/link";
import { graduatePaths } from "../data";
export function GraduatesCapabilities() {
  return <section className="mp-editorial"><div className="shell">
    <div className="mp-editorial-heading"><p className="mp-kicker">Early careers</p><h2>Find your direction.</h2><p>Explore Mayport’s work and understand the available career routes before applying.</p></div>
    <div className="mp-career-paths">{graduatePaths.map((item,index)=><article key={item.href}><p className="mp-kicker">0{index+1}</p><h3>{item.title}</h3><p>{item.text}</p><Link href={item.href} className="mp-arrow">Explore →</Link></article>)}</div>
  </div></section>;
}
