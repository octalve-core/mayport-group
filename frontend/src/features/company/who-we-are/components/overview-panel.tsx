import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const tones = {
  navy: "bg-[#0B2D71] text-white",
  burgundy: "bg-[#690021] text-white",
  wine: "bg-[#831840] text-white",
  ocean: "bg-[#005DA8] text-white",
  blue: "bg-[#0078F0] text-[#000A16]",
  forest: "bg-[#16472C] text-white",
  green: "bg-[#59B836] text-[#06182D]",
} as const;

type Props = {
  id: string;
  title: string;
  description: string;
  statement: ReactNode;
  href: string;
  label: string;
  primary: keyof typeof tones;
  secondary: keyof typeof tones;
  reverse?: boolean;
} & ({ image: string; media?: never } | { media: ReactNode; image?: never });

// Deliberately local to the Who we are overview. No shared visual styles.
export function OverviewPanel({
  id, title, description, statement, href, label, primary, secondary,
  reverse = false, image, media,
}: Props) {
  return (
    <section
      data-company-panel={id}
      aria-labelledby={id + "-heading"}
      className="grid min-w-0 overflow-hidden rounded-[16px] md:grid-cols-2 md:grid-rows-[minmax(min-content,1fr)_minmax(min-content,1fr)] md:min-h-[40rem] lg:min-h-[clamp(35rem,46.9vw,50rem)]"
    >
      <div
        data-panel-intro
        className={`flex min-w-0 flex-col justify-center gap-6 px-[clamp(1.5rem,3.3vw,3.5rem)] py-12 md:row-span-2 md:row-start-1 md:py-16 ${reverse ? "md:col-start-2" : "md:col-start-1"} ${tones[primary]}`}
      >
        <h2 id={id + "-heading"} className="max-w-[38rem] text-[clamp(2.15rem,4.1vw,4.6rem)] font-medium leading-[1.12] tracking-[-.035em] [overflow-wrap:anywhere]">
          {title}
        </h2>
        <p className="max-w-[31rem] text-[clamp(1rem,1.35vw,1.38rem)] leading-[1.5] [overflow-wrap:anywhere]">
          {description}
        </p>
      </div>
      <div
        data-panel-image
        className={`relative min-h-0 min-w-0 overflow-hidden bg-[#0B2D71] max-md:aspect-[16/10] md:min-h-[14rem] md:row-start-1 ${reverse ? "md:col-start-1" : "md:col-start-2"}`}
      >
        {media ?? (image && <Image src={image} alt="" fill unoptimized sizes="(min-width: 1705px) 692px, (min-width: 1280px) 41vw, (min-width: 768px) 45vw, 90vw" className="object-cover object-center" />)}
      </div>
      <div
        data-panel-copy
        className={`flex min-w-0 flex-col items-start justify-between gap-8 px-[clamp(1.5rem,2.8vw,3rem)] py-[clamp(1.75rem,2.8vw,3rem)] md:row-start-2 ${reverse ? "md:col-start-1" : "md:col-start-2"} ${tones[secondary]}`}
      >
        <p className="text-[clamp(1.25rem,2.15vw,2.25rem)] font-medium leading-[1.28] tracking-[-.015em] [overflow-wrap:anywhere]">{statement}</p>
        <Link href={href} className="inline-flex min-h-11 max-w-full items-center gap-3 self-start text-base font-medium text-inherit! underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current">
          <span aria-hidden="true">→</span><span className="[overflow-wrap:anywhere]">{label}</span>
        </Link>
      </div>
    </section>
  );
}
