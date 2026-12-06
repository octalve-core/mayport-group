"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

// Editorial topic links, not fabricated dated news articles. Replace with approved newsroom records.
const topics = [
  { title: "Company and leadership", image: "/images/company/mayport-introduction.png", href: "/who-we-are", category: "Company" },
  { title: "Operational capability and technical services", image: "/images/home/digital-operations.png", href: "/services/calibration-technical", category: "Operations" },
  { title: "Responsible operations and safety", image: "/images/home/refinery-night.png", href: "/sustainability/health-safety", category: "Sustainability" },
  { title: "Explore opportunities at Mayport", image: "/images/company/mayport-introduction.png", href: "/careers", category: "Careers" },
];

export function HomeNews() {
  const rail = useRef<HTMLDivElement>(null);
  const [position,setPosition] = useState(0);
  function move(direction: number) {
    const element = rail.current;
    if (!element) return;
    const card = element.querySelector("article");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
    element.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return <section className="mp-editorial mp-paper-band">
    <div className="shell">
      <div className="mp-editorial-heading"><p className="mp-kicker">Media and insights</p><h2>Discover Mayport</h2><p>Explore our people, capabilities and approach to responsible operations.</p><Link className="mp-arrow" href="/media">Visit the newsroom →</Link></div>
      <div ref={rail} className="mp-editorial-carousel" aria-label="Mayport editorial topics" tabIndex={0} onScroll={event => { const el=event.currentTarget; setPosition(el.scrollLeft / Math.max(1,el.scrollWidth-el.clientWidth)); }}>
        {topics.map(topic => <article key={topic.href}><Image src={topic.image} width={800} height={500} alt="" /><div className="mp-carousel-copy"><p className="mp-kicker">{topic.category}</p><h3>{topic.title}</h3><Link className="mp-arrow" href={topic.href}>Explore <span aria-hidden="true">→</span></Link></div></article>)}
      </div>
      <div className="mp-carousel-controls"><button type="button" aria-label="Previous topics" disabled={position<.01} onClick={()=>move(-1)}>←</button><p>Explore more topics</p><button type="button" aria-label="Next topics" disabled={position>.99} onClick={()=>move(1)}>→</button></div>
    </div>
  </section>;
}
