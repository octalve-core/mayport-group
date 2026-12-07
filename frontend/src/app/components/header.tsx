"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { navigation } from "@/src/config/navigation";

type MenuLink = { label: string; href: string };
type MenuGroup = { label: string; href: string; links: MenuLink[] };

const groups: MenuGroup[] = [
  { label: "Who we are", href: "/who-we-are", links: [
    { label: "Overview", href: "/who-we-are" },
    { label: "Vision, mission & values", href: "/who-we-are/values" },
    { label: "Our leadership", href: "/who-we-are/leadership" },
    { label: "Our history", href: "/who-we-are/history" },
    { label: "Certifications", href: "/who-we-are/certifications" },
    { label: "Corporate policies", href: "/who-we-are/policies" },
    { label: "Our locations", href: "/who-we-are/locations" },
    { label: "Contact us", href: "/contact" },
  ] },
  { label: "What we do", href: "/services", links: [
    { label: "Overview", href: "/services" },
    { label: "Upstream", href: "/services/upstream" },
    { label: "Midstream", href: "/services/procurement-logistics" },
    { label: "Downstream", href: "/services/downstream" },
    { label: "Shipping", href: "/services/marine-offshore" },
  ] },
  { label: "Sustainability", href: "/sustainability", links: navigation[3].links.map((link,index)=>index===0?{...link,label:"Overview"}:link) },
  { label: "Projects", href: "/projects", links: navigation[2].links.map((link,index)=>index===0?{...link,label:"Overview"}:link) },
  { label: "Newsroom", href: "/media", links: navigation[4].links.map((link,index)=>index===0?{...link,label:"Overview"}:link) },
  { label: "Careers", href: "/careers", links: navigation[5].links.map((link,index)=>index===0?{...link,label:"Overview"}:link) },
];

const pages = Array.from(new Map([
  ...navigation.flatMap(group => [{label:group.label,href:group.href},...group.links]),
  {label:"Contact",href:"/contact"},{label:"Corporate enquiry",href:"/contact/enquiry"},
  {label:"Site map",href:"/site-map"},{label:"Staff sign in",href:"/sign-in"},
].map(item=>[item.href,item])).values());

function Icon({kind}:{kind:"search"|"menu"|"close"|"back"|"forward"}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {kind==="search"?<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>:
      kind==="menu"?<path d="M3 7h18M3 12h18M3 17h18"/>:
      kind==="close"?<path d="m5 5 14 14M19 5 5 19"/>:
      kind==="back"?<path d="M20 12H4m7-7-7 7 7 7"/>:<path d="m9 5 7 7-7 7"/>}
  </svg>;
}

export function Header() {
  const pathname=usePathname();
  const [active,setActive]=useState<number|null>(null);
  const [solid,setSolid]=useState(false);
  const [mode,setMode]=useState<"navigation"|"search">("navigation");
  const [mobileGroup,setMobileGroup]=useState<number|null>(null);
  const [query,setQuery]=useState("");
  const header=useRef<HTMLElement>(null);
  const panel=useRef<HTMLDivElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const triggers=useRef<(HTMLButtonElement|null)[]>([]);
  const mobileTriggers=useRef<(HTMLButtonElement|null)[]>([]);
  const opener=useRef<HTMLElement|null>(null);
  const closeTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const searchInput=useRef<HTMLInputElement>(null);
  const backButton=useRef<HTMLButtonElement>(null);
  const returnGroup=useRef<number|null>(null);
  const closeButton=useRef<HTMLButtonElement>(null);

  function cancelClose() {
    if(closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current=null;
  }
  function closePanel(restore=false) {
    cancelClose();
    if(restore&&active!==null) triggers.current[active]?.focus();
    setActive(null);
  }
  function openPanel(index:number,keyboard=false) {
    cancelClose();
    setActive(index);
    if(panel.current&&active!==index) panel.current.scrollTop=0;
    if(keyboard) requestAnimationFrame(()=>panel.current?.querySelector<HTMLElement>("a")?.focus());
  }
  function scheduleClose() {
    cancelClose();
    closeTimer.current=setTimeout(()=>{
      if(!panel.current?.contains(document.activeElement)) setActive(null);
    },220);
  }
  function openDialog(next:"navigation"|"search",trigger:HTMLElement) {
    closePanel();
    opener.current=trigger;
    returnGroup.current=null;
    setMode(next);setMobileGroup(null);setQuery("");
    dialog.current?.showModal();
    document.documentElement.classList.add("mp-dialog-open");
    requestAnimationFrame(()=>next==="search"?searchInput.current?.focus():closeButton.current?.focus());
  }
  function closeDialog(){dialog.current?.close();}
  function enterGroup(index:number) {
    setMobileGroup(index);
    if(dialog.current) dialog.current.scrollTop=0;

  }
  function backToRoot(){
    returnGroup.current=mobileGroup;
    setMobileGroup(null);
    if(dialog.current) dialog.current.scrollTop=0;

  }

  useLayoutEffect(()=>{
    if(!dialog.current?.open||mode!=="navigation") return;
    if(mobileGroup!==null) backButton.current?.focus();
    else if(returnGroup.current!==null){mobileTriggers.current[returnGroup.current]?.focus();returnGroup.current=null;}
  },[mode,mobileGroup]);

  useEffect(()=>{
    const update=()=>setSolid(window.scrollY>24);
    const resize=()=>{
      if(window.innerWidth<1200) setActive(null);
      else if(dialog.current?.open&&dialog.current.dataset.mode==="navigation") dialog.current.close();
    };
    const pop=()=>{setActive(null);dialog.current?.close();};
    update();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",resize);
    window.addEventListener("popstate",pop);
    return ()=>{
      window.removeEventListener("scroll",update);
      window.removeEventListener("resize",resize);
      window.removeEventListener("popstate",pop);
      document.documentElement.classList.remove("mp-dialog-open");
      if(closeTimer.current) clearTimeout(closeTimer.current);
    };
  },[]);

  const selected=active===null?null:groups[active];
  const sub=mobileGroup===null?null:groups[mobileGroup];
  const side=active!==null&&active>=4?"right":"left";
  const isActive=(href:string)=>pathname===href||pathname.startsWith(href+"/");
  const photographic=!["/contact/enquiry","/privacy","/terms","/cookies","/accessibility","/site-map","/careers/apply"].includes(pathname);
  const filtered=pages.filter(p=>(p.label+" "+p.href).toLowerCase().includes(query.trim().toLowerCase()));
  const trigger=(index:number)=>{
    const group=groups[index];
    return <button key={group.href} ref={el=>{triggers.current[index]=el;}} className={"mn-trigger"+(isActive(group.href)?" current":"")}
      type="button" aria-expanded={active===index} aria-controls="desktop-mega-menu"
      onPointerEnter={event=>{if(event.pointerType==="mouse")openPanel(index);}}
      onClick={event=>{if(event.detail===0&&active===index)closePanel();else openPanel(index,event.detail===0);}}>
      {group.label}
    </button>;
  };

  return <header ref={header} className={"mp-header mn-header"+(solid||!photographic?" mn-solid":"")+(selected?" mn-open":"")} data-side={side}
    onBlur={event=>{if(event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget as Node))closePanel();}}
    onKeyDown={event=>{if(event.key==="Escape"&&active!==null){event.preventDefault();closePanel(true);}}}>
    <a className="mp-skip" href="#mayport-content">Skip to content</a>
    {selected&&<div className="mn-backdrop" aria-hidden="true" onPointerEnter={event=>{if(event.pointerType==="mouse")scheduleClose();}} onPointerDown={()=>closePanel(panel.current?.contains(document.activeElement)??false)}/>}
    <div className="mn-bar" onPointerEnter={cancelClose}>
      <nav className="mn-desktop mn-left" aria-label="Company and operations">{[0,1,2,3].map(trigger)}</nav>
      <Link className="mn-logo" href="/" aria-label="Mayport home" onClick={()=>closePanel()} onPointerEnter={event=>{if(event.pointerType==="mouse"&&selected)scheduleClose();}}>
        <Image src="/brand/mayport-logo.png" alt="Mayport Oil and Gas" width={2048} height={1066} priority/>
      </Link>
      <nav className="mn-desktop mn-right" aria-label="Newsroom and careers">{[4,5].map(trigger)}
        <button className="mn-icon" type="button" aria-label="Search Mayport" onClick={event=>openDialog("search",event.currentTarget)}><Icon kind="search"/></button>
      </nav>
      <div className="mn-mobile-actions">
        <button className="mn-icon" type="button" aria-label="Search Mayport" onClick={event=>openDialog("search",event.currentTarget)}><Icon kind="search"/></button>
        <button className="mn-icon" type="button" aria-label="Open navigation" aria-haspopup="dialog" onClick={event=>openDialog("navigation",event.currentTarget)}><Icon kind="menu"/></button>
      </div>
    </div>
    <div ref={panel} id="desktop-mega-menu" className="mn-side-panel" hidden={!selected} onPointerEnter={cancelClose}>
      {selected&&<nav key={selected.href} className="mn-side-links" aria-label={selected.label+" links"}>
        {selected.links.map(link=><Link key={link.href} href={link.href} aria-current={pathname===link.href?"page":undefined} onClick={()=>closePanel()}>{link.label}</Link>)}
      </nav>}
    </div>
    <dialog ref={dialog} className="mp-dialog mn-dialog" data-mode={mode} aria-labelledby="mn-dialog-title"
      onClose={()=>{document.documentElement.classList.remove("mp-dialog-open");if(opener.current?.getClientRects().length)opener.current.focus();}}
      onClick={event=>{if(event.target===event.currentTarget&&mode==="search")closeDialog();}}>
      {mode==="search"?<div className="mp-dialog-body">
        <div className="mp-dialog-head"><h2 id="mn-dialog-title">Search Mayport</h2><button type="button" className="mn-icon" aria-label="Close search" onClick={closeDialog}><Icon kind="close"/></button></div>
        <div className="mp-search"><label htmlFor="mp-search-input">Find a page</label><input id="mp-search-input" ref={searchInput} value={query} onChange={event=>setQuery(event.target.value)} placeholder="Try leadership, projects or careers"/><p role="status">{filtered.length} {filtered.length===1?"page":"pages"} found</p><div className="mp-search-results">{filtered.map(link=><Link href={link.href} key={link.href} onClick={closeDialog}>{link.label}</Link>)}</div></div>
      </div>:<>
        <div className="mn-mobile-top">
          {sub?<button ref={backButton} type="button" className="mn-icon" aria-label="Back to main menu" onClick={backToRoot}><Icon kind="back"/></button>:<span/>}
          <h2 id="mn-dialog-title" className={sub?"":"mn-sr-only"}>{sub?sub.label:"Navigation"}</h2>
          <button ref={closeButton} className="mn-icon mn-mobile-close" type="button" aria-label="Close navigation panel" onClick={closeDialog}><Icon kind="close"/></button>
        </div>
        {sub?<nav key={sub.href} className="mn-mobile-list mn-sub-list" aria-label={sub.label+" links"}>{sub.links.map(link=><Link href={link.href} key={link.href} aria-current={pathname===link.href?"page":undefined} onClick={closeDialog}>{link.label}</Link>)}</nav>:
          <nav key="root" className="mn-mobile-list" aria-label="Main navigation">{groups.map((group,index)=><button key={group.href} ref={el=>{mobileTriggers.current[index]=el;}} type="button" onClick={()=>enterGroup(index)}>{group.label}<Icon kind="forward"/></button>)}</nav>}
      </>}
    </dialog>
  </header>;
}
