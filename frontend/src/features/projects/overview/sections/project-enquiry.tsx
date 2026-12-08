import Link from "next/link";

export function ProjectEnquiry() {
  return (
    <section data-project-enquiry aria-labelledby="project-enquiry-title" className="bg-[#59B836] px-[5vw] py-[clamp(4rem,7vw,7rem)] text-center text-[#0B2D71]">
      <h2 id="project-enquiry-title" className="mx-auto max-w-[64rem] text-balance text-[clamp(2rem,4vw,4rem)] font-medium leading-tight text-[#0B2D71]!">Find out more.</h2>
      <p className="mx-auto mt-5 max-w-[44rem] text-base leading-relaxed md:text-lg">Contact Mayport for information relevant to your requirements.</p>
      <Link href="/contact/enquiry" className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-md border-2 border-[#0B2D71] px-6 py-3 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white!">Start an enquiry <span aria-hidden="true">→</span></Link>
    </section>
  );
}
