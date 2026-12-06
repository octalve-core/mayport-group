"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/src/config/navigation";

export function Header() {
  const pathname = usePathname();
  const [active, setActive] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<number | null>(null);
  const [solid, setSolid] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => setSolid(window.scrollY > 32);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setActive(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    if (mobileOpen) requestAnimationFrame(() => closeButton.current?.focus());
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

  const selected = active === null ? null : navigation[active];
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`header ${solid || selected || mobileOpen ? "solid" : ""}`}
      onMouseLeave={() => setActive(null)}
    >
      <div className="shell header-bar">
        <Link href="/" className="brand" aria-label="Mayport Oil and Gas home">
          <Image
            src="/brand/mayport-logo.png"
            alt="Mayport Oil and Gas"
            width={2048}
            height={1066}
            priority
          />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((group, index) => (
            <button
              key={group.label}
              type="button"
              className={isActive(group.href) ? "current" : ""}
              aria-expanded={active === index}
              aria-controls="desktop-mega-menu"
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onClick={() => setActive(active === index ? null : index)}
            >
              {group.label}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <Link href="/contact">Contact</Link>
          <button className="search" aria-label="Search Mayport">
            <i />
          </button>
        </div>
        <button
          className="mobile-toggle"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label="Open navigation"
        >
          <i />
          <i />
          <i />
        </button>
      </div>

      {selected && (
        <div
          id="desktop-mega-menu"
          className="mega"
          role="region"
          aria-label={`${selected.label} menu`}
        >
          <div className="shell mega-grid">
            <div className="mega-intro">
              <span className="eyebrow">Explore</span>
              <h2>{selected.label}</h2>
              <p>{selected.description}</p>
              <Link href={selected.href}>
                View overview <span>→</span>
              </Link>
            </div>
            <div className="mega-links">
              {selected.links.map((link) => (
                <Link href={link.href} key={link.href}>
                  <span>{link.label}</span>
                  <b>↗</b>
                </Link>
              ))}
            </div>
            <aside className="mega-feature">
              <span className="eyebrow">Mayport standard</span>
              <h3>{selected.featuredTitle}</h3>
              <p>{selected.featuredText}</p>
              <Link href={selected.featuredHref}>
                Discover more <span>→</span>
              </Link>
            </aside>
          </div>
        </div>
      )}

      <div
        className={`mobile-overlay ${mobileOpen ? "open" : ""}`}
        onMouseDown={(event) =>
          event.target === event.currentTarget && setMobileOpen(false)
        }
      >
        <nav
          id="mobile-navigation"
          className="mobile-drawer"
          aria-label="Mobile navigation"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a"))
              setMobileOpen(false);
          }}
        >
          <div className="mobile-drawer-head">
            <Link href="/" aria-label="Mayport home">
              <Image
                src="/brand/mayport-logo.png"
                alt="Mayport"
                width={2048}
                height={1066}
              />
            </Link>
            <button
              ref={closeButton}
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              <i />
              <i />
            </button>
          </div>
          <div className="mobile-drawer-scroll">
            {navigation.map((group, index) => (
              <section key={group.label}>
                <div>
                  <Link
                    className={isActive(group.href) ? "current" : ""}
                    href={group.href}
                  >
                    {group.label}
                  </Link>
                  <button
                    onClick={() =>
                      setMobileGroup(mobileGroup === index ? null : index)
                    }
                    aria-expanded={mobileGroup === index}
                    aria-controls={`mobile-group-${index}`}
                    aria-label={`Show ${group.label} links`}
                  >
                    <span>{mobileGroup === index ? "−" : "+"}</span>
                  </button>
                </div>
                <div
                  id={`mobile-group-${index}`}
                  className={`mobile-children ${mobileGroup === index ? "open" : ""}`}
                >
                  {group.links.map((link) => (
                    <Link href={link.href} key={link.href}>
                      {link.label}
                      <span>→</span>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
            <Link className="mobile-contact" href="/contact">
              Contact Mayport <span>→</span>
            </Link>
            <Link className="mobile-staff" href="/sign-in">
              Staff sign in
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
