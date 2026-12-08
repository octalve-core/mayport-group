import Link from "next/link";
import { servicePortfolio } from "../data";

// The four homepage divisions already link to upstream, downstream, logistics
// and marine. Retain access to the other disciplines without repeating them.
const specialistRoutes = new Set([
  "/services/engineering-construction",
  "/services/fabrication",
  "/services/calibration-technical",
]);

export function SpecialistServices() {
  return (
    <section aria-labelledby="specialist-services-heading" className="bg-white px-[5vw] py-[clamp(2.5rem,5vw,5rem)] text-[#0B2D71]">
      <div className="mx-auto max-w-[76rem]">
        <h2 id="specialist-services-heading" className="mb-5 text-xl font-medium md:text-2xl">
          Explore our specialist capabilities
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {servicePortfolio.filter((service) => specialistRoutes.has(service.href)).map((service) => (
            <Link key={service.href} href={service.href} className="flex min-h-12 items-center justify-between gap-4 border-b border-[#0B2D71]/25 py-3 font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B2D71]">
              <span>{service.title}</span><span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
