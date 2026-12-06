import Image from "next/image";
import Link from "next/link";
import type { Leader } from "../types";
export function LeadershipCard({ leader }: { leader: Leader }) {
  return (
    <article className="leader-card">
      <Link href={`/who-we-are/leadership/${leader.slug}`}>
        <Image
          src={leader.image}
          alt={`Portrait of ${leader.name}`}
          width={600}
          height={600}
        />
        <div>
          <p>{leader.role}</p>
          <h2>{leader.name}</h2>
          <span>View profile →</span>
        </div>
      </Link>
    </article>
  );
}
