import { graduatesData } from "../data";
import { GraduatesProcessStep } from "../components/graduates-process-step";
export function GraduatesProcess(){return <section className="section process-section"><div className="shell"><p className="eyebrow">Application journey</p><h2>From exploring opportunities to joining the team.</h2><ol>{graduatesData.process.map((x,i)=><GraduatesProcessStep title={x} index={i} key={x}/>)}</ol></div></section>}
