import { PublishedCollection } from "@/src/components/shared/published-content";
import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { HomeCapabilities } from "@/src/features/home/sections/home-capabilities";
import { HomeNews } from "@/src/features/home/sections/home-news";
import { servicesData } from "./data";
import { ServicesCta } from "./sections/overview-cta";
import { SpecialistServices } from "./sections/specialist-services";

export function ServicesPage() {
  return (
    <main className="mp05-page" data-page="services/overview">
      <CorporateIntro eyebrow={servicesData.eyebrow} title={servicesData.title} summary={servicesData.summary} image="/images/home/refinery-night.png"/>
      <div data-services-capabilities className="[&_a[href='/services']]:hidden">
        <HomeCapabilities />
      </div>
      <SpecialistServices />
      <PublishedCollection kind="service" title="Published service information" />
      <HomeNews />
      <ServicesCta />
    </main>
  );
}
