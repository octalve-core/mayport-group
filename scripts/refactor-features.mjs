import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
const root = new URL("../", import.meta.url).pathname;
const rows = [
  ["company", "who-we-are", "who-we-are", "Who we are"],
  ["company", "history", "who-we-are/history", "Our history"],
  ["company", "values", "who-we-are/values", "Vision, mission and values"],
  ["company", "leadership", "who-we-are/leadership", "Leadership"],
  [
    "company",
    "certifications",
    "who-we-are/certifications",
    "Certifications and memberships",
  ],
  ["company", "policies", "who-we-are/policies", "Corporate policies"],
  ["company", "locations", "who-we-are/locations", "Our locations"],
  ["services", "overview", "services", "What we do"],
  ["services", "upstream", "services/upstream", "Upstream services"],
  ["services", "downstream", "services/downstream", "Downstream services"],
  [
    "services",
    "marine-offshore",
    "services/marine-offshore",
    "Marine and offshore services",
  ],
  [
    "services",
    "engineering-construction",
    "services/engineering-construction",
    "Engineering and construction",
  ],
  ["services", "fabrication", "services/fabrication", "Fabrication"],
  [
    "services",
    "calibration-technical",
    "services/calibration-technical",
    "Calibration and technical services",
  ],
  [
    "services",
    "procurement-logistics",
    "services/procurement-logistics",
    "Procurement and logistics",
  ],
  ["projects", "overview", "projects", "Projects"],
  ["projects", "current", "projects/current", "Current projects"],
  ["projects", "completed", "projects/completed", "Completed projects"],
  ["projects", "case-studies", "projects/case-studies", "Project case studies"],
  ["projects", "locations", "projects/locations", "Operational locations"],
  ["sustainability", "overview", "sustainability", "Sustainability"],
  [
    "sustainability",
    "health-safety",
    "sustainability/health-safety",
    "Health and safety",
  ],
  [
    "sustainability",
    "environment",
    "sustainability/environment",
    "Environment",
  ],
  [
    "sustainability",
    "community-impact",
    "sustainability/community-impact",
    "Community impact",
  ],
  [
    "sustainability",
    "local-content",
    "sustainability/local-content",
    "Local content",
  ],
  ["sustainability", "esg", "sustainability/esg", "ESG commitments"],
  ["media", "overview", "media", "News and insights"],
  ["media", "press-releases", "media/press-releases", "Press releases"],
  ["media", "gallery", "media/gallery", "Photo and video gallery"],
  ["media", "documents", "media/documents", "Corporate documents"],
  ["careers", "overview", "careers", "Careers"],
  ["careers", "openings", "careers/openings", "Current openings"],
  ["careers", "graduates", "careers/graduates", "Graduate opportunities"],
  ["contact", "overview", "contact", "Contact Mayport"],
];
const image = {
  company:
    "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=2400&q=90",
  services:
    "https://images.unsplash.com/photo-1518709414768-a88981a4515d?auto=format&fit=crop&w=2400&q=90",
  projects:
    "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=2400&q=90",
  sustainability:
    "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2400&q=90",
  media:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2400&q=90",
  careers:
    "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=2400&q=90",
  contact:
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2400&q=90",
};
const pascal = (s) =>
  s
    .split("-")
    .map((x) => x[0].toUpperCase() + x.slice(1))
    .join("");
const camel = (s) => {
  const p = pascal(s);
  return p[0].toLowerCase() + p.slice(1);
};
for (const [group, slug, route, title] of rows) {
  const name = slug === "overview" ? pascal(group) : pascal(slug),
    variable = (slug === "overview" ? camel(group) : camel(slug)) + "Data",
    dir = join(root, "src/features", group, slug),
    sections = join(dir, "sections"),
    components = join(dir, "components");
  await mkdir(sections, { recursive: true });
  await mkdir(components, { recursive: true });
  await writeFile(
    join(dir, "types.ts"),
    "export type " +
      name +
      "PageData={eyebrow:string;title:string;summary:string;hero:string;capabilities:string[];expertise:string[];process:string[];safety:string[]};\n",
  );
  await writeFile(
    join(dir, "data.ts"),
    "import type{" +
      name +
      'PageData}from"./types";export const ' +
      variable +
      ":" +
      name +
      "PageData=" +
      JSON.stringify({
        eyebrow:
          group === "company"
            ? "Who we are"
            : group === "services"
              ? "What we do"
              : pascal(group),
        title,
        summary:
          "Mayport delivers " +
          title.toLowerCase() +
          " through experienced people, controlled processes and accountable leadership.",
        hero: image[group],
        capabilities: [
          "Technical competence",
          "Controlled execution",
          "Quality assurance",
          "Transparent reporting",
        ],
        expertise: ["Planning", "Engineering", "Operations", "Assurance"],
        process: [
          "Understand the requirement",
          "Plan and control the work",
          "Execute safely",
          "Verify and report",
        ],
        safety: [
          "Competent people",
          "Approved methods",
          "Stop-work authority",
          "Continuous learning",
        ],
      }) +
      ";\n",
  );
  await writeFile(
    join(components, slug + "-capability-card.tsx"),
    "export function " +
      name +
      'CapabilityCard({title,index}:{title:string;index:number}){return <article className="feature-card"><span>{String(index+1).padStart(2,"0")}</span><h3>{title}</h3><p>Delivered through Mayport’s controlled quality and HSE systems.</p></article>}\n',
  );
  await writeFile(
    join(components, slug + "-process-step.tsx"),
    "export function " +
      name +
      'ProcessStep({title,index}:{title:string;index:number}){return <li><strong>{String(index+1).padStart(2,"0")}</strong><span>{title}</span></li>}\n',
  );
  await writeFile(
    join(sections, slug + "-hero.tsx"),
    "import{" +
      variable +
      '}from"../data";export function ' +
      name +
      'Hero(){return <section className="inner-hero" style={{backgroundImage:"linear-gradient(180deg,rgba(2,17,32,.25),rgba(2,17,32,.68)),url("+' +
      variable +
      '.hero+")"}}><div className="shell"><p>{' +
      variable +
      ".eyebrow}</p><span>Explore ↓</span></div></section>}\n",
  );
  await writeFile(
    join(sections, slug + "-overview.tsx"),
    "import{" +
      variable +
      '}from"../data";export function ' +
      name +
      'Overview(){return <section className="title-stage section"><div className="shell"><h1>{' +
      variable +
      ".title}</h1><p>{" +
      variable +
      ".summary}</p></div></section>}\n",
  );
  await writeFile(
    join(sections, slug + "-capabilities.tsx"),
    "import{" +
      variable +
      '}from"../data";import{' +
      name +
      'CapabilityCard}from"../components/' +
      slug +
      '-capability-card";export function ' +
      name +
      'Capabilities(){return <section className="section feature-section"><div className="shell"><p className="eyebrow">Capabilities</p><h2>What Mayport brings to the work.</h2><div className="feature-grid">{' +
      variable +
      ".capabilities.map((x,i)=><" +
      name +
      "CapabilityCard title={x} index={i} key={x}/>)}</div></div></section>}\n",
  );
  await writeFile(
    join(sections, slug + "-expertise.tsx"),
    "import{" +
      variable +
      '}from"../data";export function ' +
      name +
      'Expertise(){return <section className="section feature-section alt"><div className="shell"><p className="eyebrow">Expertise</p><h2>Specialist knowledge. Practical delivery.</h2><div className="item-grid">{' +
      variable +
      '.expertise.map((x,i)=><div key={x}><span>{String(i+1).padStart(2,"0")}</span><b>{x}</b></div>)}</div></div></section>}\n',
  );
  await writeFile(
    join(sections, slug + "-safety.tsx"),
    "import{" +
      variable +
      '}from"../data";export function ' +
      name +
      'Safety(){return <section className="section safety-band"><div className="shell"><p className="eyebrow light">Safety and quality</p><h2>Controlled from planning to completion.</h2><ul>{' +
      variable +
      ".safety.map(x=><li key={x}>{x}</li>)}</ul></div></section>}\n",
  );
  await writeFile(
    join(sections, slug + "-process.tsx"),
    "import{" +
      variable +
      '}from"../data";import{' +
      name +
      'ProcessStep}from"../components/' +
      slug +
      '-process-step";export function ' +
      name +
      'Process(){return <section className="section process-section"><div className="shell"><p className="eyebrow">Our process</p><h2>A clear route to reliable outcomes.</h2><ol>{' +
      variable +
      ".process.map((x,i)=><" +
      name +
      "ProcessStep title={x} index={i} key={x}/>)}</ol></div></section>}\n",
  );
  await writeFile(
    join(sections, slug + "-cta.tsx"),
    'import Link from"next/link";export function ' +
      name +
      'Cta(){return <section className="page-cta section"><div className="shell"><p className="eyebrow light">Next step</p><h2>Let’s move your requirement forward.</h2><Link href="/contact">Contact Mayport →</Link></div></section>}\n',
  );
  await writeFile(
    join(dir, "page.tsx"),
    [
      "Hero",
      "Overview",
      "Capabilities",
      "Expertise",
      "Safety",
      "Process",
      "Cta",
    ]
      .map(
        (x) =>
          "import{" +
          name +
          x +
          '}from"./sections/' +
          slug +
          "-" +
          x.toLowerCase() +
          '";',
      )
      .join("") +
      "export function " +
      name +
      "Page(){return <main><" +
      name +
      "Hero/><" +
      name +
      "Overview/><" +
      name +
      "Capabilities/><" +
      name +
      "Expertise/><" +
      name +
      "Safety/><" +
      name +
      "Process/><" +
      name +
      "Cta/></main>}\n",
  );
  const feature = "@/src/features/" + group + "/" + slug;
  await writeFile(
    join(root, "src/app/(corporate)", route, "page.tsx"),
    'import type{Metadata}from"next";import{' +
      name +
      'Page}from"' +
      feature +
      '/page";import{' +
      variable +
      '}from"' +
      feature +
      '/data";export const metadata:Metadata={title:' +
      variable +
      ".title,description:" +
      variable +
      ".summary};export default function Page(){return <" +
      name +
      "Page/>}\n",
  );
}
const style =
  "\n.feature-section h2,.process-section h2,.safety-band h2{font-size:clamp(2.5rem,5vw,5rem);line-height:.98;letter-spacing:-.055em;max-width:58rem}.feature-section.alt{background:var(--mist)}.feature-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-top:3rem}.feature-card{border-top:3px solid var(--green);background:white;padding:2rem;min-height:15rem}.feature-card span{color:var(--deep);font-size:.7rem}.feature-card h3{font-size:1.35rem;margin:2rem 0 1rem}.feature-card p{color:var(--muted);line-height:1.6}.safety-band{background:var(--deep);color:white}.safety-band ul{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:#ffffff33;margin:4rem 0 0;padding:1px;list-style:none}.safety-band li{background:var(--deep);padding:2rem;font-weight:700}.process-section ol{display:grid;grid-template-columns:repeat(4,1fr);padding:0;list-style:none;margin-top:4rem}.process-section li{border-top:1px solid #aab7c0;padding:2rem 1rem 2rem 0;display:grid;gap:2rem}.process-section strong{color:var(--green)}@media(max-width:900px){.feature-grid,.safety-band ul,.process-section ol{grid-template-columns:1fr 1fr}}@media(max-width:520px){.feature-grid,.safety-band ul,.process-section ol{grid-template-columns:1fr}}\n";
const cssPath = join(root, "src/app/globals.css"),
  css = await readFile(cssPath, "utf8");
if (!css.includes(".feature-section h2")) await writeFile(cssPath, css + style);
