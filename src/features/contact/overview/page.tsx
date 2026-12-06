import { EditorialContent } from "./sections/editorial-content";
import { CorporateIntro, ClosingSection } from "@/src/components/shared/corporate-editorial";

export function ContactPage() {
  return (
    <main className="mp05-page" data-page={"contact/overview"}>
      <CorporateIntro eyebrow={"Contact"} title={"Contact Mayport"} summary={"Connect with the appropriate team for service requirements, vendor enquiries, partnerships, media or general corporate information."} tone={"teal"} />
      <EditorialContent />
      <ClosingSection
        title={"Let’s start a conversation."}
        text={"Contact Mayport for information relevant to your requirements."}
        href={"/contact/enquiry"}
        label={"Start an enquiry"}
        tone={"teal"}
      />
    </main>
  );
}
