import Link from "next/link";
import { sustainabilityTopics } from "../data";
export function SustainabilityCapabilities() {
  return <section className="mp-editorial mp-ink-band"><div className="shell">
    <div className="mp-editorial-heading"><p className="mp-kicker">In practice</p><h2>Responsible operations. Meaningful commitments.</h2><p>Explore the principles that guide our approach to sustainability.</p></div>
    <div className="mp-thematic-stack">{sustainabilityTopics.map((topic,index)=><details key={topic.href} open={index===0}><summary>{topic.title}</summary><div className="mp-thematic-copy"><p>{topic.text}</p><Link href={topic.href} className="mp-arrow">Explore this commitment →</Link></div></details>)}</div>
  </div></section>;
}
