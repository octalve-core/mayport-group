import { HeroCarousel } from "./components/hero-carousel";
import { HomeIntroduction } from "./sections/home-introduction";
import { HomeCapabilities } from "./sections/home-capabilities";
import { HomeAssurance } from "./sections/home-assurance";
import { HomeNews } from "./sections/home-news";
export function HomePage() {
  return (
    <main id="mayport-content" tabIndex={-1}>
      <HeroCarousel />
      <HomeIntroduction />
      <HomeCapabilities />
      <HomeAssurance />
      <HomeNews />
    </main>
  );
}
