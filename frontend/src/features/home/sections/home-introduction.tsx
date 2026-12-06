import Image from "next/image";
import Link from "next/link";

export function HomeIntroduction() {
  return <section className="mp-editorial">
    <div className="shell mp-intro-split">
      <Image src="/images/company/mayport-introduction.png" alt="" width={1200} height={960} />
      <div><p className="mp-kicker">Who we are</p><h2>Built for demanding operations. Driven by dependable people.</h2>
      <p>Mayport is an integrated upstream and downstream oil and gas services company with capability across construction, marine operations, offshore fabrication, calibration and technical support.</p>
      <Link className="mp-arrow" href="/who-we-are">Discover Mayport <span aria-hidden="true">→</span></Link></div>
    </div>
  </section>;
}
