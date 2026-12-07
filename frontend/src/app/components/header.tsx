"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/src/config/navigation";

const pages = Array.from(new Map([
  ...navigation.flatMap(group => [{ label: group.label, href: group.href }, ...group.links]),
  { label: "Contact", href: "/contact" }, { label: "Corporate enquiry", href: "/contact/enquiry" },
  { label: "Site map", href: "/site-map" }, { label: "Staff sign in", href: "/sign-in" },
].map(item => [item.href, item])).values());

function Logo() {
  return <Image src="/brand/mayport-logo.png" alt="Mayport Oil and Gas" width={2048} height={1066} priority />;
}

export function Header() {
  const pathname = usePathname();
  const [active, setActive] = useState<number | null>(null);
  const [solid, setSolid] = useState(false);
  const [mode, setMode] = useState<"navigation" | "search">("navigation");
  const [mobileGroup, setMobileGroup] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const opener = useRef<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }
  function closePanel(restore = false) {
    cancelClose();
    setActive(null);
    if (restore && active !== null) triggers.current[active]?.focus();
  }
  function openPanel(index: number, keyboard = false) {
    cancelClose();
    setActive(index);
    if (keyboard) requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("a")?.focus());
  }
  function openDialog(next: "navigation" | "search", trigger: HTMLElement) {
    closePanel();
    opener.current = trigger;
    setMode(next);
    setQuery("");
    setMobileGroup(null);
    dialog.current?.showModal();
    document.documentElement.classList.add("mp-dialog-open");
    requestAnimationFrame(() => { if (next === "search") searchInput.current?.focus(); else dialog.current?.querySelector<HTMLElement>(".mp-dialog-head button")?.focus(); });
  }
  function closeDialog() { dialog.current?.close(); }

  useEffect(() => {
    const update = () => setSolid(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    const resize = () => {
      if (window.innerWidth >= 1200 && dialog.current?.open && dialog.current.dataset.mode === "navigation") dialog.current.close();
      if (window.innerWidth < 1200) setActive(null);
    };
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
      document.documentElement.classList.remove("mp-dialog-open");
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setActive(null);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  const selected = active === null ? null : navigation[active];
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const photographic = pathname === "/" || !["/contact/enquiry", "/privacy", "/terms", "/cookies", "/accessibility", "/site-map", "/careers/apply"].includes(pathname);
  const filtered = pages.filter(p => (p.label + " " + p.href).toLowerCase().includes(query.trim().toLowerCase()));
  const trigger = (index: number) => {
    const group = navigation[index];
    return <button key={group.href} ref={el => { triggers.current[index] = el; }}
      type="button" className={"mp-nav-trigger" + (isActive(group.href) ? " current" : "")}
      aria-expanded={active === index} aria-controls="desktop-mega-menu"
      onPointerEnter={event => { if (event.pointerType === "mouse") openPanel(index); }}
      onClick={event => { if (event.detail === 0 && active === index) closePanel(); else openPanel(index, event.detail === 0); }}>
      {group.label}<span aria-hidden="true" className="mp-chevron">⌄</span>
    </button>;
  };

  return <header ref={header} className={"mp-header" + (pathname === "/" ? " mh-header" : "") + (solid || selected || !photographic ? " mp-solid" : "")}
    onPointerEnter={cancelClose}
    onPointerLeave={event => { if (event.pointerType === "mouse" && !panel.current?.contains(document.activeElement)) { cancelClose(); closeTimer.current = setTimeout(() => setActive(null), 180); } }}
    onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) closePanel(); }}
    onKeyDown={event => { if (event.key === "Escape" && active !== null) { event.preventDefault(); closePanel(true); } }}>
    <a className="mp-skip" href="#mayport-content">Skip to content</a>
    <div className="mp-header-bar shell">
      <nav className="mp-desktop-nav" aria-label="Company and operations">{[0, 1, 2, 3].map(trigger)}</nav>
      <Link href="/" className="mp-brand" aria-label="Mayport home" onClick={() => closePanel()}><Logo /></Link>
      <nav className="mp-desktop-nav mp-right" aria-label="Media, careers and contact">{[4, 5].map(trigger)}
        <Link href="/contact" onClick={() => closePanel()} aria-current={isActive("/contact") ? "page" : undefined}>Contact</Link>
        <button type="button" className="mp-icon-button" aria-label="Search Mayport" onClick={event => openDialog("search", event.currentTarget)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>
      </nav>
      <div className="mp-mobile-actions">
        <button type="button" className="mp-icon-button" aria-label="Search Mayport" onClick={event => openDialog("search", event.currentTarget)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>
        <button type="button" className="mp-icon-button" aria-label="Open navigation" aria-haspopup="dialog" onClick={event => openDialog("navigation", event.currentTarget)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
      </div>
    </div>
    <div ref={panel} id="desktop-mega-menu" className="mp-mega" hidden={!selected}>
      {selected && <div className="shell mp-mega-grid">
        <div><p className="mp-kicker">Explore Mayport</p><h2>{selected.label}</h2><p>{selected.description}</p><Link className="mp-arrow" href={selected.href} onClick={() => closePanel()}>View overview <span aria-hidden="true">→</span></Link></div>
        <div className="mp-mega-links">{selected.links.map(link => <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} onClick={() => closePanel()}>{link.label}<span aria-hidden="true">→</span></Link>)}</div>
        <aside className="mp-mega-feature"><p className="mp-kicker">Mayport in focus</p><h3>{selected.featuredTitle}</h3><p>{selected.featuredText}</p><Link className="mp-arrow" href={selected.featuredHref} onClick={() => closePanel()}>Discover more <span aria-hidden="true">→</span></Link></aside>
      </div>}
    </div>
    <dialog ref={dialog} className="mp-dialog" data-mode={mode} aria-labelledby="mp-dialog-title"
      onClose={() => { document.documentElement.classList.remove("mp-dialog-open"); if (opener.current?.getClientRects().length) opener.current.focus(); }}
      onClick={event => { if (event.target === event.currentTarget) closeDialog(); }}>
      <div className="mp-dialog-body">
        <div className="mp-dialog-head"><h2 id="mp-dialog-title">{mode === "search" ? "Search Mayport" : "Explore Mayport"}</h2><button type="button" className="mp-icon-button" aria-label="Close navigation panel" onClick={closeDialog}>✕</button></div>
        {mode === "search" ? <div className="mp-search">
          <label htmlFor="mp-search-input">Find a page</label><input id="mp-search-input" ref={searchInput} value={query} onChange={event => setQuery(event.target.value)} placeholder="Try leadership, projects or careers" />
          <p role="status">{filtered.length} {filtered.length === 1 ? "page" : "pages"} found</p>
          <div className="mp-search-results">{filtered.map(link => <Link key={link.href} href={link.href} onClick={closeDialog}>{link.label}<span aria-hidden="true">→</span></Link>)}</div>
        </div> : <nav className="mp-mobile-nav" aria-label="Mobile navigation">
          {navigation.map((group, index) => <div className="mp-mobile-group" key={group.href}>
            <div><Link href={group.href} onClick={closeDialog} aria-current={pathname === group.href ? "page" : undefined}>{group.label}</Link><button type="button" aria-expanded={mobileGroup === index} aria-controls={"mp-mobile-group-" + index} aria-label={"Toggle " + group.label + " links"} onClick={() => setMobileGroup(mobileGroup === index ? null : index)}>{mobileGroup === index ? "−" : "+"}</button></div>
            <div id={"mp-mobile-group-" + index} hidden={mobileGroup !== index}>{group.links.map(link => <Link href={link.href} key={link.href} onClick={closeDialog} aria-current={pathname === link.href ? "page" : undefined}>{link.label}<span aria-hidden="true">→</span></Link>)}</div>
          </div>)}
          <Link href="/contact" className="mp-button" onClick={closeDialog}>Contact Mayport →</Link><Link href="/sign-in" className="mp-arrow" onClick={closeDialog}>Staff sign in →</Link>
        </nav>}
      </div>
    </dialog>
  </header>;
}
