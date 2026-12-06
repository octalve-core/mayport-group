import Image from "next/image";
import Link from "next/link";
const groups = [
  {
    title: "Company",
    links: [
      ["Who we are", "/who-we-are"],
      ["Our history", "/who-we-are/history"],
      ["Leadership", "/who-we-are/leadership"],
      ["Vision, mission & values", "/who-we-are/values"],
      ["Certifications", "/who-we-are/certifications"],
      ["Policies", "/who-we-are/policies"],
      ["Locations", "/who-we-are/locations"],
    ],
  },
  {
    title: "Capabilities",
    links: [
      ["Services overview", "/services"],
      ["Upstream services", "/services/upstream"],
      ["Downstream services", "/services/downstream"],
      ["Marine & offshore", "/services/marine-offshore"],
      ["Engineering & construction", "/services/engineering-construction"],
      ["Fabrication", "/services/fabrication"],
      ["Calibration & technical", "/services/calibration-technical"],
      ["Procurement & logistics", "/services/procurement-logistics"],
    ],
  },
  {
    title: "Projects & impact",
    links: [
      ["Projects overview", "/projects"],
      ["Current projects", "/projects/current"],
      ["Completed projects", "/projects/completed"],
      ["Case studies", "/projects/case-studies"],
      ["Health & safety", "/sustainability/health-safety"],
      ["Environment", "/sustainability/environment"],
      ["Community impact", "/sustainability/community-impact"],
      ["Local content", "/sustainability/local-content"],
      ["ESG commitments", "/sustainability/esg"],
    ],
  },
  {
    title: "Media & careers",
    links: [
      ["News & insights", "/media"],
      ["Press releases", "/media/press-releases"],
      ["Photo & video gallery", "/media/gallery"],
      ["Corporate documents", "/media/documents"],
      ["Working at Mayport", "/careers"],
      ["Current openings", "/careers/openings"],
      ["Graduate opportunities", "/careers/graduates"],
      ["Apply to Mayport", "/careers/apply"],
    ],
  },
  {
    title: "Contact & access",
    links: [
      ["General enquiries", "/contact"],
      ["Request a service", "/contact/enquiry?type=service"],
      ["Vendor registration", "/contact/enquiry?type=vendor"],
      ["Partnership enquiry", "/contact/enquiry?type=partnership"],
      ["Media enquiry", "/contact/enquiry?type=media"],
      ["Staff portal", "/sign-in"],
      ["Administrative access", "/sign-in"],
    ],
  },
];
export function Footer() {
  return (
    <footer>
      <div className="shell">
        <div className="footer-intro">
          <div>
            <Image
              className="footer-logo"
              src="/brand/mayport-logo.png"
              alt="Mayport Oil and Gas"
              width={2048}
              height={1066}
            />
            <p>
              Integrated energy, marine and industrial solutions delivered
              through disciplined people, accountable systems and responsible
              operations.
            </p>
            <p className="footer-registration">
              Mayport Oil & Gas Company Limited · RC 7226146
            </p>
          </div>
          <div>
            <p>Company updates and operational insights</p>
            <Link className="subscribe" href="/media">
              Visit the Mayport newsroom →
            </Link>
          </div>
        </div>
        <div className="footer-directory">
          {groups.map((group) => (
            <div key={group.title}>
              <h4>{group.title}</h4>
              {group.links.map(([label, href]) => (
                <Link key={`${href}-${label}`} href={href}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="footer-contact-row">
          <div>
            <span>Corporate enquiries</span>
            <Link href="mailto:info@mayportoilandgas.com">
              info@mayportoilandgas.com
            </Link>
          </div>
          <div>
            <span>Service requirements</span>
            <Link href="/contact/enquiry?type=service">
              Submit a service request →
            </Link>
          </div>
          <div>
            <span>Location</span>
            <Link href="/who-we-are/locations">Nigeria · View offices →</Link>
          </div>
        </div>
        <div className="footer-utility">
          <nav>
            <Link href="/site-map">Site map</Link>
            <Link href="/accessibility">Accessibility</Link>
            <Link href="/terms">Terms of use</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/cookies">Cookie statement</Link>
          </nav>
          <span>Nigeria</span>
        </div>
        <div className="footer-bottom">
          <span>
            © 2026 Mayport Oil & Gas Company Limited. All rights reserved.
          </span>
          <div>
            <Link href="https://www.facebook.com/" aria-label="Facebook">
              Facebook
            </Link>
            <Link href="https://www.instagram.com/" aria-label="Instagram">
              Instagram
            </Link>
            <Link href="https://www.linkedin.com/" aria-label="LinkedIn">
              LinkedIn
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
