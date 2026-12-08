import { OverviewPanel } from "../components/overview-panel";

export function ContactUs() {
  return (
    <OverviewPanel
      id="contact-us"
      title="Contact us"
      description="Whether you are defining a project, sourcing technical expertise or exploring a long-term partnership, our team is ready to understand your requirements and connect you with the right Mayport services."
      statement="Discuss your next project with us. Email support@mayportoilandgas.com or call +234 704 800 0428."
      href="/contact"
      label="Get in touch with Mayport"
      primary="forest"
      secondary="green"
      image="/header/contact/overview-contact.webp"
    />
  );
}
