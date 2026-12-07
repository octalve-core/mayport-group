import { HeroCarousel } from "./components/hero-carousel";
import { HomeIntroduction } from "./sections/home-introduction";
import { HomeCapabilities } from "./sections/home-capabilities";
import { HomeNews } from "./sections/home-news";
export function HomePage(){return <main id="mayport-content" className="mp-home-visual text-[#0B2D71]" tabIndex={-1}><HeroCarousel/><HomeIntroduction/><HomeCapabilities/><HomeNews/></main>;}
