import { CorporateIntro } from "@/src/components/shared/corporate-editorial";
import type { PublishedRecord } from "@/src/components/shared/published-content";
import { configuration,djangoRead } from "@/src/lib/django/server";
import { SubscriptionCta } from "@/src/features/media/overview/components/subscription-cta";
import { VideoLibrary } from "./components/video-library";

export async function GalleryPage({page=1}:{page?:number}){
 const result=await djangoRead<{results:PublishedRecord[];next_page:number|null}>("business/public/content/media/?page="+page);
 return <main className="mp05-page" data-page="media/gallery">
      <CorporateIntro eyebrow={"Media"} title={"Photo and video gallery"} summary={"Explore visual resources and request authorised images or media for external use."} tone={"teal"} />
      <VideoLibrary data={result.data??{results:[],next_page:null}} page={page} unavailable={Boolean(configuration())&&result.status!==200}/>
      <SubscriptionCta newsletter/>
 </main>;
}
