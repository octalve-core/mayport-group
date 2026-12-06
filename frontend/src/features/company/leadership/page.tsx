import { LeadershipHero } from "./sections/leadership-hero";
import { LeadershipIntroduction } from "./sections/leadership-introduction";
import { LeadershipGrid } from "./sections/leadership-grid";
import { LeadershipGovernance } from "./sections/leadership-governance";
import { LeadershipCta } from "./sections/leadership-cta";
export function LeadershipPage() {
  return (
    <main className="page-layout-3">
      <LeadershipHero />
      <LeadershipIntroduction />
      <LeadershipGrid />
      <LeadershipGovernance />
      <LeadershipCta />
    </main>
  );
}
