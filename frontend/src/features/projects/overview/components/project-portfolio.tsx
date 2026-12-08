"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProjectPortfolioCard } from "./project-portfolio-card";
import { projectCategories } from "../portfolio-data";

export function ProjectPortfolio() {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false, overflow: true });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      // Account for the focus-ring gutter and fractional browser scroll offsets.
      const tolerance = 6;
      const next = { start: el.scrollLeft <= tolerance, end: el.scrollLeft >= max - tolerance, overflow: max > tolerance };
      setEdges(old => old.start === next.start && old.end === next.end && old.overflow === next.overflow ? old : next);
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    el.addEventListener("scroll", update, { passive: true });
    return () => { observer.disconnect(); el.removeEventListener("scroll", update); };
  }, []);

  function move(direction: -1 | 1) {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    if (!el || !first || !second) return;
    const step = Math.abs(second.offsetLeft - first.offsetLeft);
    const max = el.scrollWidth - el.clientWidth;
    const target = Math.max(0, Math.min(max, el.scrollLeft + direction * step));
    el.scrollTo({ left: target <= 6 ? 0 : target >= max - 6 ? max : target, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const arrow = "grid size-12 shrink-0 place-items-center rounded-full border border-[#0B2D71]/25 bg-white! text-[#0B2D71]! transition-colors hover:bg-[#0B2D71]! hover:text-white! focus-visible:bg-[#0B2D71]! focus-visible:text-white! disabled:opacity-35 disabled:hover:bg-white! disabled:hover:text-[#0B2D71]! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71] motion-reduce:transition-none";

  return (
    <section data-project-portfolio aria-labelledby="project-portfolio-heading" className="bg-[#f3f3f3] px-[5vw] py-[clamp(3.5rem,6vw,7rem)] text-[#0B2D71]">
      <div className="mx-auto max-w-[86.5rem]">
        <div className="mb-[clamp(2rem,3vw,3.25rem)] grid items-start gap-5 md:grid-cols-[1.6fr_1fr] md:gap-12">
          <h2 id="project-portfolio-heading" className="max-w-[40rem] text-balance text-[clamp(2rem,3.5vw,3.75rem)] font-medium leading-[1.12] tracking-tight">Explore our project portfolio</h2>
          <p className="max-w-[28rem] text-base leading-relaxed text-[#25364a] md:justify-self-end md:text-lg">From technical planning and mobilisation to inspection and handover, we bring together energy, engineering and marine capabilities to support our clients’ project requirements.</p>
        </div>
        <ul id="project-portfolio-track" ref={track} className="relative -m-1 flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto overscroll-x-contain p-1 lg:grid lg:grid-cols-4 lg:overflow-visible [scrollbar-width:thin]">
          {projectCategories.map(category => (
            <li key={category.slug} className="min-w-0 shrink-0 basis-[84%] snap-start sm:basis-[calc((100%-1rem)/2)] lg:basis-auto">
              <ProjectPortfolioCard category={category} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-[#52606f]">Illustrative service environments.</p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
          <Link href="/services" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#59B836] px-8 py-3 text-sm font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71]">Explore our services <span aria-hidden="true">↗</span></Link>
          <div className="flex items-center gap-3 lg:hidden" aria-label="Project portfolio controls">
            <button type="button" aria-label="Previous project category" aria-controls="project-portfolio-track" className={arrow} disabled={!edges.overflow || edges.start} onClick={() => move(-1)}><span aria-hidden="true">←</span></button>
            <button type="button" aria-label="Next project category" aria-controls="project-portfolio-track" className={arrow} disabled={!edges.overflow || edges.end} onClick={() => move(1)}><span aria-hidden="true">→</span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
