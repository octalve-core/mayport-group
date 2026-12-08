import Image from "next/image";
import Link from "next/link";
import type { ProjectCategory } from "../portfolio-data";

export function ProjectPortfolioCard({ category }: { category: ProjectCategory }) {
  return (
    <Link
      href={category.href}
      data-project-card={category.slug}
      className="group relative isolate flex min-h-[21rem] w-full flex-col justify-end overflow-hidden rounded-[16px] bg-[#0B2D71] text-white! hover:text-white! focus-visible:text-white! aspect-[3/4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71]"
    >
      <Image src={category.image} alt="" fill unoptimized sizes="(min-width: 1536px) 320px, (min-width: 1024px) 21vw, (min-width: 640px) 43vw, 79vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-[#0B2D71]/35 via-transparent to-transparent" />
      <div className="relative isolate px-5 pt-5 pb-5 text-white! [text-shadow:0_1px_2px_#071d43,0_0_3px_#071d43,0_0_6px_#071d43]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/20" />
        <div data-project-caption aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgba(89,184,54,0.5)] backdrop-blur-[2px] transition-colors group-hover:bg-[rgba(89,184,54,0.55)] group-focus-visible:bg-[rgba(89,184,54,0.55)] motion-reduce:transition-none" />
        <div className="flex items-end justify-between gap-2">
          <h3 className="text-[clamp(1.15rem,1.4vw,1.5rem)] font-medium leading-[1.2] text-white!">{category.title}</h3>
          <span aria-hidden="true" className="shrink-0 text-xl text-white! transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">↗</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-white!">{category.description}</p>
      </div>
    </Link>
  );
}
