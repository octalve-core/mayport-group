import Image from "next/image";
import Link from "next/link";

type Props = {
  id: string;
  topic: string;
  title: string;
  description: string;
  icon: string;
  href: string;
  label: string;
  dark?: boolean;
  policyLink?: boolean;
};

// Local to the sustainability overview: no global styles or shared redesign.
export function SustainabilityPanel({ id, topic, title, description, icon, href, label, dark = false, policyLink = false }: Props) {
  return (
    <section
      data-sustainability-panel={id}
      aria-labelledby={id + "-heading"}
      className={`px-[5vw] pt-[clamp(3.75rem,5.5vw,6rem)] pb-[clamp(3rem,3.5vw,4rem)] text-center ${dark ? "bg-[#0B2D71] text-white" : "bg-white text-[#0B2D71]"}`}
    >
      <div className="mx-auto flex max-w-[76rem] flex-col items-center">
        <div className="grid size-[clamp(8.5rem,15.45vw,16.5rem)] shrink-0 place-items-center rounded-full bg-[#eeeeee]">
          <Image src={icon} alt="" width={240} height={240} unoptimized className="h-[76%] w-[76%]" />
        </div>
        <h2
          id={id + "-heading"}
          className={`mt-[clamp(2.5rem,4.4vw,4.75rem)] max-w-[59rem] text-balance text-[clamp(2rem,3.8vw,4rem)] font-medium leading-[1.08] tracking-tight ${dark ? "text-[#39BCEB]" : "text-[#0B2D71]"}`}
        >
          <span className="sr-only">{topic}: </span>{title}
        </h2>
        <p className={`mt-[clamp(1.5rem,2vw,2.25rem)] max-w-[39rem] text-pretty text-base leading-[1.55] md:text-lg ${dark ? "text-white" : "text-[#101010]"}`}>
          {description}
        </p>
        <Link href={href} className={`mt-10 inline-flex min-h-12 max-w-full items-center justify-center gap-3 rounded-md border-2 px-6 py-3 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 ${dark ? "border-[#39BCEB] text-white! hover:bg-[#005DA8] hover:text-white! focus-visible:bg-[#005DA8] focus-visible:text-white! focus-visible:outline-[#ffd36b]" : "border-[#005DA8] text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white! focus-visible:outline-[#0B2D71]"}`}>
          <span aria-hidden="true">↗</span><span>{label}</span>
        </Link>
        {policyLink && <Link href="/who-we-are/policies" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">Read our corporate policies</Link>}
      </div>
    </section>
  );
}
