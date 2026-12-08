import Link from "next/link";

export function SubscriptionCta({newsletter=false}:{newsletter?:boolean}={}) {
  return <section data-newsroom-contact className="bg-white px-[5vw] py-[clamp(3rem,5vw,5rem)] text-center text-[#0B2D71]" aria-labelledby="newsroom-contact-heading">
    <h2 id="newsroom-contact-heading" className="text-[clamp(1.8rem,2.2vw,2.5rem)] font-medium">{newsletter?"Mayport newsletter":"Stay informed with Mayport"}</h2>
    <p className="mx-auto mt-4 max-w-[43rem] leading-relaxed text-[#25364a]">{newsletter?"Request updates from our communications team on company news, industry insights and new publications.":"Connect with our communications team for company news, industry insights, publications and media enquiries."}</p>
    <Link href="/contact/enquiry?type=media" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-md bg-[#59B836] px-6 py-3 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white!">{newsletter?"Request newsletter updates →":"Contact our communications team →"}</Link>
  </section>;
}
