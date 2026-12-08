import {CareerPanel} from "../components/career-panel";
import Link from "next/link";
export function EditorialContent(){
 return <>
 <section className="bg-[#f3f3f3] px-[5vw] py-[clamp(3rem,5vw,6rem)]"><div className="mx-auto grid max-w-[74rem] gap-[clamp(2rem,4vw,4rem)]">
  <CareerPanel title="Careers at Mayport" description="Bring your expertise to the energy and industrial services sector. Explore published opportunities in engineering, operations, marine services and business support, and discover where your skills can contribute." image="/header/careers/openings.webp" href="/careers/openings" label="View current openings"/>
  <CareerPanel title="Students and recent graduates" description="Build a foundation for your professional journey. Explore early-career pathways, prepare relevant evidence of your skills and review published opportunities that match your qualifications." image="/header/careers/graduates.webp" href="/careers/graduates" label="Explore graduate opportunities" green/>
 </div></section>
 <section className="bg-white px-[5vw] py-14 text-[#0B2D71]"><div className="mx-auto max-w-[74rem]"><h2 className="text-2xl font-medium">Apply with confidence</h2><p className="mt-4 max-w-3xl leading-relaxed text-[#30343B]">Verify vacancies through Mayport’s official careers channels. Do not send money or sensitive identity documents to an unverified recruiter.</p><Link href="/contact/enquiry?type=career" className="mt-4 inline-flex min-h-11 items-center font-medium text-[#0B2D71]! hover:underline">Verify a recruitment enquiry →</Link></div></section>
 </>;
}
