import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { EditorialContent } from "./sections/editorial-content";

export function MediaPage() {
  return <main className="mp05-page" data-page="media/overview">
    <CorporateIntro eyebrow="Media" title="Newsroom" summary="Stay connected to Mayport through company news, industry insights, featured videos and official publications across the energy value chain." tone="navy"/>
    <EditorialContent/>
  </main>;
}
