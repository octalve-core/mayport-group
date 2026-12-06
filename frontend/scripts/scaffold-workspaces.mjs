import fs from "node:fs";
import path from "node:path";
const admin = {
  content: ["Pages", "Homepage stories", "Navigation", "SEO metadata"],
  projects: [
    "Current projects",
    "Completed projects",
    "Case studies",
    "Locations",
  ],
  media: ["News", "Press releases", "Images", "Documents"],
  careers: ["Vacancies", "Applications", "Shortlists", "Response templates"],
  enquiries: ["New", "Reviewing", "Contacted", "Closed"],
  users: ["Users", "Roles", "MFA status", "Access review"],
  audit: ["Authentication", "Content changes", "Role changes", "Data exports"],
  settings: ["Company profile", "Forms", "Notifications", "Retention"],
};
const portal = {
  announcements: [
    "Company updates",
    "Operational notices",
    "Events",
    "Recognition",
  ],
  hse: [
    "Safety alerts",
    "Toolbox talks",
    "Incident reporting",
    "Emergency contacts",
  ],
  documents: ["Policies", "Assigned documents", "Forms", "Download centre"],
  training: [
    "Assigned learning",
    "HSE modules",
    "Technical learning",
    "Completion history",
  ],
  support: [
    "IT request",
    "Administration request",
    "Facilities request",
    "My requests",
  ],
  profile: ["Personal details", "Department", "Security", "Preferences"],
};
const pascal = (value) =>
  value
    .split("-")
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join("");
for (const [mode, modules] of Object.entries({ admin, portal }))
  for (const [slug, items] of Object.entries(modules)) {
    const feature = path.resolve(`src/features/${mode}/${slug}`),
      section = path.join(feature, "sections"),
      components = path.join(feature, "components"),
      route = path.resolve(`src/app/${mode}/${slug}`);
    fs.mkdirSync(section, { recursive: true });
    fs.mkdirSync(components, { recursive: true });
    fs.mkdirSync(route, { recursive: true });
    const name = pascal(slug),
      title = slug[0].toUpperCase() + slug.slice(1);
    fs.writeFileSync(
      path.join(feature, "data.ts"),
      `export const ${slug}Data={title:${JSON.stringify(title)},description:${JSON.stringify(mode === "admin" ? "A controlled Mayport administration module with role-restricted access and auditable actions." : "A secure staff workspace module for company information, resources and assigned activity.")},items:${JSON.stringify(items)}};\n`,
    );
    fs.writeFileSync(
      path.join(components, `${slug}-module-card.tsx`),
      `export function ${name}ModuleCard({title}:{title:string}){return <article><h2>{title}</h2><p>Open the controlled ${title.toLowerCase()} workflow.</p><button type="button">Open module →</button></article>}\n`,
    );
    fs.writeFileSync(
      path.join(section, `${slug}-overview.tsx`),
      `import{${slug}Data}from"../data";import{${name}ModuleCard}from"../components/${slug}-module-card";export function ${name}Overview(){return <main className="dashboard"><div className="dash-title"><p className="eyebrow">${mode === "admin" ? "Administration" : "Staff workspace"}</p><h1>{${slug}Data.title}</h1><p>{${slug}Data.description}</p></div><div className="module-grid">{${slug}Data.items.map(item=><${name}ModuleCard title={item} key={item}/>)}</div></main>}\n`,
    );
    fs.writeFileSync(
      path.join(feature, "page.tsx"),
      `import{${name}Overview}from"./sections/${slug}-overview";export function ${name}Page(){return <${name}Overview/>}\n`,
    );
    const allowed =
      mode === "admin"
        ? '["super_admin","corporate_admin","editor","approver","hr_admin","hse_officer","operations_editor","enquiry_officer","auditor"]'
        : '["super_admin","corporate_admin","editor","approver","hr_admin","hse_officer","operations_editor","enquiry_officer","staff","auditor"]';
    fs.writeFileSync(
      path.join(route, "page.tsx"),
      `import{requireRole}from"@/src/app/lib/auth/session";import{WorkspaceShell}from"@/src/app/components/workspace-shell";import{${name}Page}from"@/src/features/${mode}/${slug}/page";export default async function Page(){const session=await requireRole(${allowed});return <WorkspaceShell mode="${mode}" name={session.name} role={session.role}><${name}Page/></WorkspaceShell>}\n`,
    );
  }
console.log("Created independent admin and staff workspace feature modules.");
