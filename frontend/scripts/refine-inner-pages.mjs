import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src/features");
const titleCase = (value) =>
  value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
const images = [
  "https://images.unsplash.com/photo-1518709414768-a88981a4515d?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1531834685032-c34bf0d84c77?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1497366412874-3415097a27e7?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1531497865144-0464ef8fb9a9?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=2400&q=90",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2400&q=90",
];

const service = {
  overview: {
    title: "Integrated services",
    summary:
      "Mayport combines upstream, downstream, marine, construction and technical disciplines to support complex requirements through one accountable delivery structure.",
    capabilities: [
      "Upstream operations",
      "Downstream support",
      "Marine and offshore",
      "Engineering and technical services",
    ],
    expertise: [
      "Requirement definition",
      "Multidisciplinary planning",
      "Controlled mobilisation",
      "Integrated assurance",
    ],
    process: [
      "Define scope and interfaces",
      "Build the delivery plan",
      "Mobilise competent resources",
      "Verify outcomes and close out",
    ],
    safety: [
      "HSE planning",
      "Qualified personnel",
      "Quality hold points",
      "Traceable reporting",
    ],
  },
  upstream: {
    title: "Upstream services",
    summary:
      "From drilling support and well services to exploration data and production operations, Mayport coordinates specialist capability around safe and controlled field execution.",
    capabilities: [
      "Drilling rig supply and operation",
      "Casing and tubing running",
      "Well completion and testing",
      "Well-control monitoring",
    ],
    expertise: [
      "Directional drilling analysis",
      "Wireline and well logging",
      "LWD and MWD support",
      "Seismic data acquisition",
    ],
    process: [
      "Review well programme",
      "Confirm people and equipment",
      "Execute under approved procedures",
      "Capture and report well data",
    ],
    safety: [
      "Permit-to-work discipline",
      "Well-control readiness",
      "Equipment certification",
      "Stop-work authority",
    ],
  },
  downstream: {
    title: "Downstream services",
    summary:
      "Mayport supports processing, storage, distribution and industrial facilities with coordinated maintenance, materials and operational services.",
    capabilities: [
      "Facility support",
      "Storage and distribution",
      "Process equipment services",
      "Operational maintenance",
    ],
    expertise: [
      "Work-pack development",
      "Shutdown coordination",
      "Mechanical support",
      "Asset-integrity assistance",
    ],
    process: [
      "Assess facility requirement",
      "Plan interfaces and isolation",
      "Execute controlled work",
      "Test, document and hand over",
    ],
    safety: [
      "Isolation assurance",
      "Hazardous-area awareness",
      "Environmental controls",
      "Completion verification",
    ],
  },
  "marine-offshore": {
    title: "Marine and offshore services",
    summary:
      "Mayport provides coordinated marine logistics, offshore construction support and operational assistance for work in demanding coastal and offshore environments.",
    capabilities: [
      "Marine logistics",
      "Offshore construction support",
      "Vessel coordination",
      "Personnel and materials movement",
    ],
    expertise: [
      "Lift and voyage planning",
      "Marine-interface control",
      "Offshore mobilisation",
      "Operational communications",
    ],
    process: [
      "Confirm offshore requirement",
      "Plan vessel and interface needs",
      "Mobilise under marine controls",
      "Track delivery and demobilise",
    ],
    safety: [
      "Marine risk assessment",
      "Weather monitoring",
      "Certified lifting systems",
      "Journey and personnel control",
    ],
  },
  "engineering-construction": {
    title: "Engineering and construction",
    summary:
      "Mayport supports projects from scope definition and technical coordination through construction, upgrade, installation and disciplined handover.",
    capabilities: [
      "Construction and upgrades",
      "Civil and mechanical works",
      "Installation support",
      "Commissioning coordination",
    ],
    expertise: [
      "Design-interface review",
      "Method statements",
      "Construction planning",
      "Quality documentation",
    ],
    process: [
      "Validate scope and constructability",
      "Develop execution controls",
      "Build and inspect",
      "Commission and hand over",
    ],
    safety: [
      "Approved work methods",
      "Daily task risk review",
      "Quality inspection points",
      "Controlled change management",
    ],
  },
  fabrication: {
    title: "Fabrication services",
    summary:
      "Mayport delivers workshop and site fabrication support with attention to material control, dimensional accuracy, weld quality and documented inspection.",
    capabilities: [
      "Structural fabrication",
      "Piping fabrication",
      "Offshore fabrication support",
      "Repair and modification",
    ],
    expertise: [
      "Material traceability",
      "Fit-up and welding",
      "Dimensional control",
      "NDT coordination",
    ],
    process: [
      "Review drawings and materials",
      "Prepare fabrication sequence",
      "Fabricate and inspect",
      "Coat, preserve and release",
    ],
    safety: [
      "Hot-work controls",
      "Welder qualification",
      "Lifting discipline",
      "Inspection records",
    ],
  },
  "calibration-technical": {
    title: "Calibration and technical services",
    summary:
      "Mayport helps operators maintain confidence in measurement, instrumentation and technical systems through controlled calibration and verification support.",
    capabilities: [
      "Instrument calibration",
      "Measurement verification",
      "Technical inspection",
      "Maintenance support",
    ],
    expertise: [
      "Pressure and temperature",
      "Electrical measurement",
      "Test-equipment control",
      "Calibration records",
    ],
    process: [
      "Identify instrument and range",
      "Confirm reference standard",
      "Calibrate and evaluate",
      "Label, certify and report",
    ],
    safety: [
      "Traceable standards",
      "Controlled test environment",
      "Competent technicians",
      "Exception reporting",
    ],
  },
  "procurement-logistics": {
    title: "Procurement and logistics",
    summary:
      "Mayport coordinates compliant sourcing, expediting, inspection and delivery of industrial materials and equipment for energy-sector requirements.",
    capabilities: [
      "Technical procurement",
      "Materials supply",
      "Expediting and inspection",
      "Special transportation",
    ],
    expertise: [
      "Vendor qualification",
      "Specification compliance",
      "Logistics planning",
      "Delivery documentation",
    ],
    process: [
      "Validate requisition",
      "Source and technically evaluate",
      "Inspect and expedite",
      "Deliver with records",
    ],
    safety: [
      "Approved vendors",
      "Material conformity",
      "Load security",
      "Chain-of-custody records",
    ],
  },
};

const company = {
  "who-we-are": {
    title: "Who we are",
    summary:
      "Mayport Oil and Gas Company Limited is an integrated Nigerian energy-services enterprise supporting upstream, downstream, construction, marine, fabrication, calibration and offshore operations.",
    capabilities: [
      "Integrated service delivery",
      "Professional technical teams",
      "Flexible project mobilisation",
      "Local and international standards",
    ],
    expertise: [
      "Energy services",
      "Marine operations",
      "Industrial construction",
      "Technical assurance",
    ],
    process: [
      "Understand the client need",
      "Assemble the right disciplines",
      "Deliver under clear controls",
      "Build lasting operational value",
    ],
    safety: ["Integrity", "Collaboration", "Diversity", "Excellence"],
  },
  history: {
    title: "Our history",
    summary:
      "Mayport has evolved into a professional oil and gas servicing company by developing the people, partnerships and technical capacity required for increasingly complex work.",
    capabilities: [
      "Entrepreneurial foundation",
      "Capability development",
      "Service diversification",
      "Responsible growth",
    ],
    expertise: [
      "Business resilience",
      "Client relationships",
      "Technical partnerships",
      "Organisational learning",
    ],
    process: [
      "Establish the enterprise",
      "Develop core capability",
      "Expand integrated services",
      "Strengthen governance and scale",
    ],
    safety: [
      "Institutional ownership",
      "Documented knowledge",
      "Responsible leadership",
      "Continuous improvement",
    ],
  },
  values: {
    title: "Vision, mission and values",
    summary:
      "Mayport’s vision is to be recognised as a partner of choice for oil and gas support services, delivering innovative and sustainable solutions through teamwork.",
    capabilities: ["Integrity", "Collaboration", "Diversity", "Excellence"],
    expertise: [
      "Innovation",
      "Teamwork",
      "Client commitment",
      "Responsible partnership",
    ],
    process: [
      "Listen with intent",
      "Decide responsibly",
      "Deliver with discipline",
      "Learn and improve",
    ],
    safety: [
      "Ethical conduct",
      "Respect for people",
      "Transparent action",
      "Accountable results",
    ],
  },
  policies: {
    title: "Corporate policies",
    summary:
      "Our policies translate governance, HSE, quality, ethics and responsible business expectations into clear requirements for employees, contractors and partners.",
    capabilities: [
      "HSE policy",
      "Quality policy",
      "Ethics and conduct",
      "Data and information governance",
    ],
    expertise: [
      "Policy ownership",
      "Controlled approval",
      "Staff communication",
      "Periodic review",
    ],
    process: [
      "Draft against requirements",
      "Review with accountable owners",
      "Approve and publish",
      "Monitor and update",
    ],
    safety: [
      "Version control",
      "Acknowledgement records",
      "Exception escalation",
      "Audit readiness",
    ],
  },
  certifications: {
    title: "Certifications and memberships",
    summary:
      "Mayport maintains the licences, registrations, competence records and industry relationships required for responsible participation in Nigeria’s energy-services sector.",
    capabilities: [
      "Regulatory licences",
      "Corporate registrations",
      "Personnel competence",
      "Industry memberships",
    ],
    expertise: [
      "Requirement tracking",
      "Renewal coordination",
      "Document control",
      "Client prequalification",
    ],
    process: [
      "Identify obligation",
      "Verify evidence",
      "Approve and register",
      "Monitor expiry and renewal",
    ],
    safety: [
      "Authentic records",
      "Controlled access",
      "Expiry alerts",
      "Independent verification",
    ],
  },
  locations: {
    title: "Where we operate",
    summary:
      "Mayport coordinates client requirements, project mobilisation and field support through a Nigerian operating base and a network of specialist partners.",
    capabilities: [
      "Corporate coordination",
      "Project mobilisation",
      "Field support",
      "Partner network",
    ],
    expertise: [
      "Local logistics",
      "Stakeholder coordination",
      "Site readiness",
      "Remote support",
    ],
    process: [
      "Confirm operational location",
      "Assess access and resources",
      "Mobilise people and materials",
      "Maintain field communication",
    ],
    safety: [
      "Journey management",
      "Site induction",
      "Emergency contacts",
      "Location-specific controls",
    ],
  },
};

const dictionaries = {
  projects: {
    summary:
      "Mayport applies disciplined planning, controlled execution and transparent reporting to move project requirements from definition to safe closeout.",
    caps: [
      "Defined scope",
      "Integrated planning",
      "Controlled execution",
      "Documented closeout",
    ],
    expert: [
      "Schedule control",
      "Interface management",
      "Quality assurance",
      "Progress reporting",
    ],
    process: [
      "Qualify the opportunity",
      "Plan scope and resources",
      "Execute and monitor",
      "Verify and hand over",
    ],
    safe: [
      "Approved work packs",
      "Competent supervision",
      "Inspection points",
      "Lessons learned",
    ],
  },
  sustainability: {
    summary:
      "Mayport integrates health, safety, environmental responsibility, community consideration and local capability development into its operating decisions.",
    caps: [
      "Health and safety",
      "Environmental care",
      "Community engagement",
      "Local content",
    ],
    expert: [
      "Risk management",
      "Stakeholder dialogue",
      "Compliance tracking",
      "Performance review",
    ],
    process: [
      "Understand the context",
      "Set commitments and controls",
      "Implement with accountability",
      "Measure, learn and improve",
    ],
    safe: [
      "Leadership ownership",
      "Worker participation",
      "Transparent reporting",
      "Continuous improvement",
    ],
  },
  media: {
    summary:
      "Access Mayport’s approved company news, operational insights, press information, visual resources and corporate documents.",
    caps: [
      "Company news",
      "Press information",
      "Photo and video",
      "Corporate resources",
    ],
    expert: [
      "Editorial review",
      "Media governance",
      "Document control",
      "Brand consistency",
    ],
    process: [
      "Develop verified content",
      "Review facts and permissions",
      "Approve for publication",
      "Publish and maintain",
    ],
    safe: [
      "Source verification",
      "Consent and rights",
      "Approval workflow",
      "Version history",
    ],
  },
  careers: {
    summary:
      "Mayport provides a professional environment where capable people can contribute, learn and build experience across energy and industrial services.",
    caps: [
      "Professional careers",
      "Technical opportunities",
      "Graduate development",
      "Learning and teamwork",
    ],
    expert: [
      "Role clarity",
      "Competence development",
      "Performance support",
      "Career progression",
    ],
    process: [
      "Review opportunities",
      "Submit an application",
      "Complete fair assessment",
      "Onboard safely",
    ],
    safe: [
      "Equal opportunity",
      "Candidate privacy",
      "Safe onboarding",
      "Code of conduct",
    ],
  },
  contact: {
    summary:
      "Connect with Mayport for service requirements, partnerships, vendor enquiries, media requests or general corporate information.",
    caps: [
      "General enquiries",
      "Service requests",
      "Vendor registration",
      "Media and partnerships",
    ],
    expert: [
      "Request classification",
      "Department assignment",
      "Response tracking",
      "Secure record handling",
    ],
    process: [
      "Select enquiry type",
      "Provide relevant details",
      "Receive acknowledgement",
      "Track response and closure",
    ],
    safe: [
      "Validated submissions",
      "Spam protection",
      "Restricted access",
      "Retention controls",
    ],
  },
};

const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (
      entry.name === "data.ts" &&
      !target.includes("/admin/") &&
      !target.includes("/portal/") &&
      !target.includes("/home/")
    )
      files.push(target);
  }
}
walk(root);

files.forEach((file, index) => {
  const directory = path.dirname(file);
  const relative = path.relative(root, directory).replaceAll("\\", "/");
  const [group, slug] = relative.split("/");
  const original = fs.readFileSync(file, "utf8");
  const variable = original.match(/export const (\w+)Data/)?.[1];
  const typeName = original.match(/import type\{(\w+)\}/)?.[1];
  if (!variable || !typeName) return;
  const existingTitle =
    original.match(/"title":"([^"]+)"/)?.[1] || titleCase(slug || group);
  let record =
    group === "services"
      ? service[slug]
      : group === "company"
        ? company[slug]
        : undefined;
  if (!record) {
    const base = dictionaries[group] || dictionaries.contact;
    const qualifier = slug === "overview" ? titleCase(group) : titleCase(slug);
    record = {
      title: existingTitle || qualifier,
      summary: `${qualifier}. ${base.summary}`,
      capabilities: base.caps,
      expertise: base.expert,
      process: base.process,
      safety: base.safe,
    };
  }
  const hero = images[index % images.length];
  const payload = {
    eyebrow:
      group === "company"
        ? "Who we are"
        : group === "services"
          ? "What we do"
          : titleCase(group),
    title: record.title,
    summary: record.summary,
    hero,
    capabilities: record.capabilities,
    expertise: record.expertise,
    process: record.process,
    safety: record.safety,
  };
  fs.writeFileSync(
    file,
    `import type{${typeName}}from"./types";export const ${variable}Data:${typeName}=${JSON.stringify(payload)};\n`,
  );
  const prefix = variable.charAt(0).toUpperCase() + variable.slice(1);
  const heroFile = path.join(directory, "sections", `${variable}-hero.tsx`);
  if (fs.existsSync(heroFile))
    fs.writeFileSync(
      heroFile,
      `import Link from"next/link";import{${variable}Data}from"../data";export function ${prefix}Hero(){return <section className="inner-hero" style={{backgroundImage:"linear-gradient(180deg,rgba(2,17,32,.18),rgba(2,17,32,.72)),url("+${variable}Data.hero+")"}}><div className="shell"><p>{${variable}Data.eyebrow}</p><Link href="#page-overview">Explore ↓</Link></div></section>}\n`,
    );
  const overviewFile = path.join(
    directory,
    "sections",
    `${variable}-overview.tsx`,
  );
  if (fs.existsSync(overviewFile))
    fs.writeFileSync(
      overviewFile,
      `import{${variable}Data}from"../data";export function ${prefix}Overview(){return <section id="page-overview" className="title-stage section"><div className="shell"><h1 style={{backgroundImage:"url("+${variable}Data.hero+")"}}>{${variable}Data.title}</h1><p>{${variable}Data.summary}</p></div></section>}\n`,
    );
  const pageFile = path.join(directory, "page.tsx");
  if (fs.existsSync(pageFile)) {
    const page = fs.readFileSync(pageFile, "utf8");
    fs.writeFileSync(
      pageFile,
      page.replace(
        "return <main>",
        `return <main className="page-layout-${(index % 4) + 1}">`,
      ),
    );
  }
});
console.log(`Refined ${files.length} page feature folders.`);
