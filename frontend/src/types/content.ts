export type ContentBlock = {
  eyebrow: string;
  title: string;
  body: string;
  points?: string[];
  image?: string;
};
export type PageContent = {
  key: string;
  eyebrow: string;
  title: string;
  summary: string;
  hero: string;
  blocks: ContentBlock[];
  cta: { title: string; label: string; href: string };
};
