export type NavigationLink = { label: string; href: string };
export type NavigationGroup = {
  label: string;
  href: string;
  description: string;
  links: NavigationLink[];
  featuredTitle: string;
  featuredText: string;
  featuredHref: string;
};

export const navigation: NavigationGroup[] = [
  {
    label: "Who we are",
    href: "/who-we-are",
    description:
      "Meet the people, principles and operating standards behind Mayport.",
    links: [
      { label: "Company overview", href: "/who-we-are" },
      { label: "Our history", href: "/who-we-are/history" },
      { label: "Vision, mission & values", href: "/who-we-are/values" },
      { label: "Leadership", href: "/who-we-are/leadership" },
      {
        label: "Certifications & memberships",
        href: "/who-we-are/certifications",
      },
      { label: "Corporate policies", href: "/who-we-are/policies" },
      { label: "Locations", href: "/who-we-are/locations" },
    ],
    featuredTitle: "A company built around dependable delivery.",
    featuredText:
      "Experienced leadership, accountable teams and a commitment to industry best practice.",
    featuredHref: "/who-we-are/leadership",
  },
  {
    label: "What we do",
    href: "/services",
    description:
      "Integrated technical capability across upstream, downstream, marine and industrial operations.",
    links: [
      { label: "Services overview", href: "/services" },
      { label: "Upstream services", href: "/services/upstream" },
      { label: "Downstream services", href: "/services/downstream" },
      { label: "Marine & offshore", href: "/services/marine-offshore" },
      {
        label: "Engineering & construction",
        href: "/services/engineering-construction",
      },
      { label: "Fabrication", href: "/services/fabrication" },
      {
        label: "Calibration & technical",
        href: "/services/calibration-technical",
      },
      {
        label: "Procurement & logistics",
        href: "/services/procurement-logistics",
      },
    ],
    featuredTitle: "Complex requirements. One accountable partner.",
    featuredText:
      "From technical planning to execution and assurance, Mayport connects every stage of delivery.",
    featuredHref: "/services",
  },
  {
    label: "Projects",
    href: "/projects",
    description:
      "See how disciplined planning becomes safe, controlled and measurable project delivery.",
    links: [
      { label: "Projects overview", href: "/projects" },
      { label: "Current projects", href: "/projects/current" },
      { label: "Completed projects", href: "/projects/completed" },
      { label: "Project case studies", href: "/projects/case-studies" },
      { label: "Operational locations", href: "/projects/locations" },
    ],
    featuredTitle: "Delivery made visible.",
    featuredText:
      "Clear project controls, transparent reporting and evidence-led closeout.",
    featuredHref: "/projects/case-studies",
  },
  {
    label: "Sustainability",
    href: "/sustainability",
    description:
      "Responsible operations that protect people, communities and the environments where we work.",
    links: [
      { label: "Our approach", href: "/sustainability" },
      { label: "Health & safety", href: "/sustainability/health-safety" },
      { label: "Environment", href: "/sustainability/environment" },
      { label: "Community impact", href: "/sustainability/community-impact" },
      { label: "Local content", href: "/sustainability/local-content" },
      { label: "ESG commitments", href: "/sustainability/esg" },
    ],
    featuredTitle: "Safety starts before the work begins.",
    featuredText:
      "HSE planning, stop-work authority and continuous learning are built into our operating method.",
    featuredHref: "/sustainability/health-safety",
  },
  {
    label: "Media",
    href: "/media",
    description:
      "Company news, operational insights, press information and approved corporate resources.",
    links: [
      { label: "News & insights", href: "/media" },
      { label: "Press releases", href: "/media/press-releases" },
      { label: "Photo & video gallery", href: "/media/gallery" },
      { label: "Corporate documents", href: "/media/documents" },
    ],
    featuredTitle: "The latest from Mayport.",
    featuredText:
      "Follow our operations, partnerships and contribution to Nigeria’s energy value chain.",
    featuredHref: "/media",
  },
  {
    label: "Careers",
    href: "/careers",
    description:
      "Build meaningful expertise in a company that values safety, learning and accountable teamwork.",
    links: [
      { label: "Working at Mayport", href: "/careers" },
      { label: "Current openings", href: "/careers/openings" },
      { label: "Graduate opportunities", href: "/careers/graduates" },
      { label: "Application portal", href: "/careers/apply" },
    ],
    featuredTitle: "Do work that moves industry forward.",
    featuredText:
      "Explore professional, technical and early-career opportunities at Mayport.",
    featuredHref: "/careers/openings",
  },
];
