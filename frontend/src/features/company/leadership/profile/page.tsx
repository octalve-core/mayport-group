import Image from "next/image";
import {InnerPageHero} from "@/src/components/shared/inner-page-hero";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLeader } from "../data";
export function LeadershipProfilePage({ slug }: { slug: string }) {
  const leader = getLeader(slug);
  if (!leader) notFound();
  return (
    <main className="leader-profile">
      <InnerPageHero title={leader.name} summary={leader.summary}/>
      <section className="section"><div className="shell"><Link href="/who-we-are/leadership">← Leadership</Link><p className="eyebrow">{leader.role}</p><Image src={leader.image} alt={`Portrait of ${leader.name}`} width={800} height={800} style={{width:"min(100%, 26rem)",height:"auto"}}/></div></section>
      <section className="section">
        <div className="shell leader-bio">
          <p className="eyebrow">Profile</p>
          <div>
            {leader.biography.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <h2>Leadership focus</h2>
            <ul>
              {leader.experience.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="page-cta section">
        <div className="shell">
          <p className="eyebrow light">Mayport leadership</p>
          <h2>Purpose-led direction. Accountable execution.</h2>
          <Link href="/contact">Contact Mayport →</Link>
        </div>
      </section>
    </main>
  );
}
