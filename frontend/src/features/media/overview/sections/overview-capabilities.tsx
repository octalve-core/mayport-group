import Link from "next/link";
import { mediaDirectory } from "../data";
export function MediaCapabilities() {
  return <section className="mp-editorial mp-paper-band"><div className="shell">
    <div className="mp-editorial-heading"><p className="mp-kicker">Newsroom</p><h2>Explore Mayport’s media resources.</h2><p>Company information, visual resources and corporate materials.</p></div>
    <div className="mp-media-directory">{mediaDirectory.map((item,index)=><Link href={item.href} key={item.title}><div><p className="mp-kicker">{String(index+1).padStart(2,"0")}</p><h3>{item.title}</h3></div><p>{item.text}</p><strong>Explore →</strong></Link>)}</div>
  </div></section>;
}
