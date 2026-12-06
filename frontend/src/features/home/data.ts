import type { Capability, HeroStory } from "./types";
export const heroStories: HeroStory[] = [
  {
    eyebrow: "Integrated energy services",
    title: "Powering progress. Delivering with purpose.",
    summary:
      "Mayport connects specialist people, disciplined systems and operational insight across Nigeria’s energy value chain.",
    image: "/images/home/refinery-night.png",
    href: "/services",
    linkLabel: "Explore our capabilities",
  },
  {
    eyebrow: "Technology-led operations",
    title: "Precision for industry Demands.",
    summary:
      "Engineering, technical assurance and data-informed execution aligned around safer, more dependable outcomes.",
    image: "/images/home/digital-operations.png",
    href: "/services/calibration-technical",
    linkLabel: "See technical services",
  },
  {
    eyebrow: "Marine and offshore",
    title: "Connected capability—from shore to offshore.",
    summary:
      "Responsive marine support, offshore construction expertise and accountable coordination for complex operations.",
    image:
      "https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=2400&q=90",
    href: "/services/marine-offshore",
    linkLabel: "Explore marine services",
  },
];
export const capabilities: Capability[] = [
  {
    title: "Engineering & construction",
    text: "Planning, design coordination, construction and upgrade support governed by clear controls.",
    image:
      "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=1600&q=88",
    href: "/services/engineering-construction",
  },
  {
    title: "Marine & offshore",
    text: "Vessel, logistics and operational support for demanding marine and offshore environments.",
    image:
      "https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=1600&q=88",
    href: "/services/marine-offshore",
  },
  {
    title: "Fabrication & technical services",
    text: "Fabrication, inspection, calibration and maintenance delivered with precision and traceability.",
    image:
      "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=1600&q=88",
    href: "/services/fabrication",
  },
];
