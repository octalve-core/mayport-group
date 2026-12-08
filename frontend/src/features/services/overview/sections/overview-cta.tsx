import Link from "next/link";

export function ServicesCta() {
  return (
    <section
      data-services-cta
      aria-labelledby="services-enquiry-heading"
      className="bg-[#0B2D71] px-[5vw] pt-[clamp(4rem,9vw,10rem)] pb-[clamp(3rem,4vw,4.5rem)] text-center text-white"
    >
      <div className="mx-auto flex max-w-[76rem] flex-col items-center">
        <h2
          id="services-enquiry-heading"
          className="max-w-[53rem] text-balance text-[clamp(2.25rem,4.5vw,4.75rem)] font-medium leading-[1.1] tracking-tight"
        >
          Let’s move your next project forward.
        </h2>
        <p className="mt-8 max-w-[39rem] text-pretty text-base leading-relaxed md:text-lg">
          From specialist field support to integrated engineering and marine
          solutions, our team is ready to understand your requirements and
          help you identify the right services for your project.
        </p>
        <Link
          href="/contact/enquiry?type=service"
          className="mt-10 inline-flex min-h-12 max-w-full items-center justify-center gap-3 rounded-md border-2 border-[#0078F0] px-6 py-3 text-sm font-medium text-white! transition-colors hover:bg-[#005DA8] hover:text-white! focus-visible:bg-[#005DA8] focus-visible:text-white! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36b] motion-reduce:transition-none"
        >
          <span aria-hidden="true">→</span>
          Make an enquiry
        </Link>
      </div>
    </section>
  );
}
