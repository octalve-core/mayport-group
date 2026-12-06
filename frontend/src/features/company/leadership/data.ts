import type { Leader } from "./types";
export const leaders: Leader[] = [
  {
    slug: "victor-emeka",
    name: "Victor Emeka",
    role: "Managing Director / Chief Executive Officer",
    image: "/images/leadership/victor-emeka.png",
    summary:
      "An entrepreneur and business leader with more than two decades of experience building and guiding enterprises.",
    biography: [
      "Victor Emeka is an entrepreneur and business leader with more than two decades of experience. He has led DeVicky Property Mart Ltd and DeVicky Automobile Ltd—businesses he founded and developed through disciplined leadership.",
      "His approach centres on dependable partnerships, accountable execution and the long-term development of people and enterprises. As Managing Director and Chief Executive Officer, he provides strategic direction for Mayport’s growth and operating standards.",
    ],
    experience: [
      "Corporate strategy",
      "Enterprise leadership",
      "Business development",
      "Partnership stewardship",
    ],
  },
  {
    slug: "juliana-emeka",
    name: "Juliana O. Emeka",
    role: "Director",
    image: "/images/leadership/juliana-emeka.png",
    summary:
      "An industrial-relations graduate, entrepreneur and creative director with extensive experience serving clients in Nigeria and overseas.",
    biography: [
      "Juliana O. Emeka holds a bachelor’s degree in Industrial Relations and Personnel Management. She is an entrepreneur and creative director whose business experience spans more than a decade.",
      "She serves on the board of Mayport Oil & Gas Company Limited, contributing a people-focused and entrepreneurial perspective to governance and organisational development.",
    ],
    experience: [
      "People and organisation",
      "Entrepreneurship",
      "Client experience",
      "Board governance",
    ],
  },
  {
    slug: "jennifer-emeka",
    name: "Jennifer Emeka",
    role: "Director",
    image: "/images/leadership/jennifer-emeka.png",
    summary:
      "A real-estate entrepreneur and investment consultant recognised for trust, resilience and innovative market development.",
    biography: [
      "Jennifer Emeka is an entrepreneur, real-estate professional and investment consultant with close to a decade of business experience in Nigeria’s competitive property market.",
      "She holds a BSc in Entrepreneurship and Business Management and has undertaken further training through Pan-Atlantic University’s Enterprise Development Centre and the Metropolitan School of Business and Management, UK. She serves Mayport as a director.",
    ],
    experience: [
      "Investment advisory",
      "Market development",
      "Entrepreneurship",
      "Board governance",
    ],
  },
];
export function getLeader(slug: string) {
  return leaders.find((leader) => leader.slug === slug);
}
