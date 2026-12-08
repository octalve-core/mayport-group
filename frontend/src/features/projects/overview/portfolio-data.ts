export type ProjectCategory = {
  slug: string;
  title: string;
  description: string;
  href: string;
  image: string;
};

// Category navigation, not individual project or completion records.
export const projectCategories = [
  {
    "slug": "current",
    "title": "Current projects",
    "description": "Project planning, mobilisation and controlled execution.",
    "href": "/projects/current",
    "image": "/images/projects/overview/current.webp"
  },
  {
    "slug": "completed",
    "title": "Completed projects",
    "description": "Quality assurance, completion and documented handover.",
    "href": "/projects/completed",
    "image": "/images/projects/overview/completed.webp"
  },
  {
    "slug": "case-studies",
    "title": "Project case studies",
    "description": "Technical challenges, delivery approaches and project outcomes.",
    "href": "/projects/case-studies",
    "image": "/images/projects/overview/case-studies.png"
  },
  {
    "slug": "locations",
    "title": "Operational locations",
    "description": "Onshore, coastal and offshore service environments.",
    "href": "/projects/locations",
    "image": "/images/projects/overview/locations.webp"
  }
] satisfies ProjectCategory[];
