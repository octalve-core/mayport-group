import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { HomeNews } from "@/src/features/home/sections/home-news";
import { EditorialContent } from "./sections/editorial-content";

export function SustainabilityPage() {
  return (
    <main className="mp05-page" data-page="sustainability/overview">
      <CorporateIntro eyebrow="Sustainability" title="Sustainability" summary="Health, safety, environmental responsibility, community consideration and local capability are important to responsible operations." tone="teal"/>
      <EditorialContent />
      <HomeNews />
    </main>
  );
}
