import {PublishedCollection} from "@/src/components/shared/published-content";
import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function GalleryPage() {
  return (
    <main className="mp05-page" data-page={"media/gallery"}>
      <CorporateIntro eyebrow={"Media"} title={"Photo and video gallery"} summary={"Explore visual resources and request authorised images or media for external use."} tone={"teal"} />
      <EditorialContent />
      <PublishedCollection kind="media" title="Published media records"/><ClosingSection
        title={"Find out more."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"teal"}
      />
    </main>
  );
}
