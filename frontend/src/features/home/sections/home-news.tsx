"use client";
import Image from "next/image";
import Link from "next/link";
import {useState} from "react";
// Undated editorial links, not invented news releases.
const stories=[
{title:"Our people and the principles behind our work",image:"/images/company/mayport-introduction.png",href:"/who-we-are",category:"Company"},
{title:"Precision and technical capability across operations",image:"/images/home/digital-operations.png",href:"/services/calibration-technical",category:"Operations"},
{title:"Responsible operations and a focus on safety",image:"/images/home/refinery-night.png",href:"/sustainability/health-safety",category:"Sustainability"},
{title:"Explore career opportunities at Mayport",image:"/images/company/mayport-introduction.png",href:"/careers",category:"Careers"}
];
export function HomeNews(){const [active,setActive]=useState(0);return <section className="mh-news" aria-labelledby="mh-news-heading" aria-roledescription="carousel"><div className="mh-news-layout"><div className="mh-news-heading"><p className="mh-label">Newsroom</p><h2 id="mh-news-heading">Latest at<br/>Mayport</h2><Link href="/media">Explore the newsroom →</Link></div><div className="mh-news-cards">{[0,1,2].map(offset=>{const story=stories[(active+offset)%stories.length];return <article className={offset===0?"mh-news-card mh-news-featured":"mh-news-card"} key={story.href}><div className="mh-news-image"><Image src={story.image} alt="" fill sizes="(max-width:760px) 88vw, 30vw"/></div><div className="mh-news-copy"><p>{story.category} · Explore Mayport</p><h3>{story.title}</h3><Link href={story.href}>→ Explore</Link></div></article>;})}</div></div><div className="mh-news-controls"><button className="mh-news-arrow" aria-label="Previous story" onClick={()=>setActive(v=>(v+stories.length-1)%stories.length)}>←</button>{stories.map((story,index)=><button className={index===active?"mh-news-dot current":"mh-news-dot"} key={story.href} aria-label={`Show newsroom story ${index+1}`} aria-current={index===active?"true":undefined} onClick={()=>setActive(index)}/>)}<button className="mh-news-arrow" aria-label="Next story" onClick={()=>setActive(v=>(v+1)%stories.length)}>→</button><span className="mh-visually-hidden" role="status">Story {active+1} of {stories.length}: {stories[active].title}</span></div></section>;}
