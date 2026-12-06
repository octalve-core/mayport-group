"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { heroStories } from "../data";

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (paused || hovered || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const timer = window.setInterval(() => {
      setActive((value) => (value + 1) % heroStories.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, hovered]);

  return (
    <section
      className="home-hero"
      aria-roledescription="carousel"
      aria-label="Mayport highlights"
      onFocusCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setPaused(true); }}
      onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
    >
      {heroStories.map((story, index) => (
        <article
          key={story.title}
          className={`hero-slide ${index === active ? "active" : ""}`}
          style={{
            backgroundImage: `linear-gradient(90deg,rgba(2,18,35,.88),rgba(2,18,35,.18)),url('${story.image}')`,
          }}
          aria-hidden={index !== active}
          inert={index !== active}
        >
          <div className="shell hero-slide-copy">
            <p className="eyebrow light">{story.eyebrow}</p>
            <h1>{story.title}</h1>
            <p>{story.summary}</p>
            <Link href={story.href}>
              {story.linkLabel} <span>→</span>
            </Link>
          </div>
        </article>
      ))}
      <div className="shell hero-controls">
        <div>
          {heroStories.map((story, index) => (
            <button
              key={story.title}
              type="button"
              onClick={() => { setActive(index); setPaused(true); }}
              className={index === active ? "active" : ""}
              aria-label={`Show story ${index + 1}`}
              aria-current={index === active ? "true" : undefined}
            />
          ))}
        </div>
        <button
          type="button"
          className="pause"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
        >
          {paused ? "▶" : "Ⅱ"}
        </button>
      </div>
    </section>
  );
}
