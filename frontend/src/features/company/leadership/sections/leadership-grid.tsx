import { leaders } from "../data";
import { LeadershipCard } from "../components/leadership-card";
export function LeadershipGrid(){return <section id="leadership-team" className="leadership-section section"><div className="shell"><div className="mp-editorial-heading"><p className="mp-kicker">Board and executive leadership</p><h2>Meet our leadership.</h2><p>Explore the profiles of Mayport’s leaders.</p></div><div className="leadership-grid">{leaders.map(leader=><LeadershipCard key={leader.slug} leader={leader}/>)}</div></div></section>}
