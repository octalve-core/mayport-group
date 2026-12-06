import { EditorialStoryCard } from "@/src/components/shared/editorial-story";
import { capabilities } from "../data";

export function HomeCapabilities() {
  return <section className="mp-editorial mp-paper-band">
    <div className="shell">
      <div className="mp-editorial-heading"><p className="mp-kicker">What we do</p><h2>Connected capabilities. One standard of excellence.</h2>
        <p>From drilling support and pipelines to marine, fabrication and technical assurance, Mayport brings the required disciplines together.</p>
      </div>
      <div className="mp-story-stack">{capabilities.map((story,index) => <EditorialStoryCard key={story.href} story={story} index={index}/>)}</div>
    </div>
  </section>;
}
