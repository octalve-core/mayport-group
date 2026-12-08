import { OverviewPanel } from "../components/overview-panel";
import Image from "next/image";
import { leaders } from "../../leadership/data";

export function OurLeadership() {
  return (
    <OverviewPanel
      id="our-leadership"
      title="Our leadership"
      description="Our board brings entrepreneurial experience, business insight and a people-focused perspective to Mayport. Together, our directors guide the company’s strategic direction and commitment to responsible growth."
      statement="Meet Victor Emeka, Managing Director and CEO, and directors Juliana O. Emeka and Jennifer Emeka."
      href="/who-we-are/leadership"
      label="Meet our leadership"
      primary="navy"
      secondary="ocean"
      reverse
      media={
        <div className="absolute inset-0 grid grid-cols-3 gap-px bg-white">
          {leaders.map((leader) => (
            <div key={leader.slug} className="relative min-w-0 overflow-hidden bg-slate-100">
              <Image src={leader.image} alt={leader.name} fill unoptimized sizes="(min-width: 1705px) 231px, (min-width: 768px) 15vw, 30vw" className="object-contain object-center" />
            </div>
          ))}
        </div>
      }
    />
  );
}
