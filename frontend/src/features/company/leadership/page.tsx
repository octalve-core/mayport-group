import {InnerPageHero} from "@/src/components/shared/inner-page-hero";
import { LeadershipGrid } from "./sections/leadership-grid";
import { LeadershipGovernance } from "./sections/leadership-governance";
import { LeadershipCta } from "./sections/leadership-cta";
export function LeadershipPage() {
  return (
    <main className="page-layout-3">
      <InnerPageHero title="Leadership" summary="Mayport is guided by leaders who bring entrepreneurial judgement, accountable governance and a long-term commitment to dependable service."/>
      <LeadershipGrid />
      <LeadershipGovernance />
      <LeadershipCta />
    </main>
  );
}
