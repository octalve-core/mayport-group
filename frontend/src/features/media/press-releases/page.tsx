import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import { configuration,djangoRead } from "@/src/lib/django/server";
import { SubscriptionCta } from "@/src/features/media/overview/components/subscription-cta";
import { PressGrid } from "./components/press-grid";
import type { ArticlePage } from "./article-data";

export async function PressReleasesPage({page=1}:{page?:number}) {
 const result=await djangoRead<ArticlePage>("business/public/content/news/?page="+page);
 return <main className="mp05-page" data-page="media/press-releases">
      <CorporateIntro eyebrow={"Media"} title={"Press releases"} summary={"Access authorised company announcements and direct media enquiries to Mayport."} tone={"plum"} />
      <PressGrid data={result.data??{results:[],next_page:null}} page={page} unavailable={Boolean(configuration())&&result.status!==200}/>
      <SubscriptionCta newsletter/>
 </main>;
}
