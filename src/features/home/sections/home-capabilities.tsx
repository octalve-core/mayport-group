import Image from "next/image";
import Link from "next/link";
import { capabilities } from "../data";
export function HomeCapabilities() {
  return (
    <section className="section capabilities">
      <div className="shell">
        <div className="section-head">
          <div>
            <p className="eyebrow">What we do</p>
            <h2>
              Connected capabilities.
              <br />
              One standard of excellence.
            </h2>
          </div>
          <p>
            From drilling support and pipelines to marine, fabrication and
            technical assurance, Mayport brings the required disciplines
            together.
          </p>
        </div>
        <div className="cap-grid">
          {capabilities.map((item, i) => (
            <Link
              href={item.href}
              className={`cap-card cap-${i + 1}`}
              key={item.title}
            >
              <Image src={item.image} alt="" width={1400} height={900} />
              <div>
                <span>0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <b>Explore capability →</b>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
