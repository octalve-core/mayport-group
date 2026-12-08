import Link from "next/link";
import Image from "next/image";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { documentUrl } from "../publication";
import { DocumentCard } from "./document-card";

export function DocumentsGrid({records,unavailable=false}:{records:PublishedRecord[];unavailable?:boolean}) {
  const documents=records.filter(item=>item.publication&&documentUrl(item.publication.url));
  return <section data-corporate-documents aria-labelledby="corporate-documents-heading" className="bg-[#f3f3f3] px-[5vw] py-[clamp(3.5rem,6vw,7rem)] text-[#0B2D71]">
    <div className="mx-auto max-w-[76rem]">
      <div className="mx-auto mb-10 max-w-[48rem] text-center">
        <h2 id="corporate-documents-heading" className="text-[clamp(1.8rem,2.2vw,2.5rem)] font-medium">Corporate documents</h2>
        <p className="mt-4 leading-relaxed text-[#25364a]">Access Mayport’s official publications, company resources and reference materials for clients, partners and stakeholders.</p>
      </div>
      {documents.length>0?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{documents.map(item=><DocumentCard key={item.id} item={item}/>)}</div>:
        <div className="mx-auto grid max-w-lg justify-items-center gap-4 text-center"><Image src="/images/media/overview/document-cover-default.svg" alt="" width={160} height={210} unoptimized className="h-auto w-36 shadow-md"/><p role="status" className="text-[#25364a]">{unavailable?"Corporate publications are temporarily unavailable.":"Official publications will be available here as they are released."}</p></div>}
      <div className="mt-9 text-center"><Link href="/media/documents" className="inline-flex min-h-12 items-center rounded-md border border-[#0B2D71] px-6 font-medium text-[#0B2D71]! hover:bg-[#0B2D71] hover:text-white! focus-visible:bg-[#0B2D71] focus-visible:text-white!">Explore corporate documents →</Link></div>
    </div>
  </section>;
}
