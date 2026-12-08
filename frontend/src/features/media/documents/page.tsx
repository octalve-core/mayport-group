import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { configuration,djangoRead } from "@/src/lib/django/server";
import { SubscriptionCta } from "@/src/features/media/overview/components/subscription-cta";
import { PublicationsArchive } from "./components/publications-archive";

export async function DocumentsPage({page=1}:{page?:number}){
 const result=await djangoRead<{results:PublishedRecord[];next_page:number|null}>("business/public/content/document/?page="+page);
 return <main className="mp05-page" data-page="media/documents">
      <CorporateIntro eyebrow={"Media"} title={"Corporate documents"} summary={"Find the appropriate route to request approved corporate information and supporting documents."} tone={"navy"} />
      <PublicationsArchive key={page} data={result.data??{results:[],next_page:null}} page={page} unavailable={Boolean(configuration())&&result.status!==200}/>
      <SubscriptionCta newsletter/>
 </main>;
}
