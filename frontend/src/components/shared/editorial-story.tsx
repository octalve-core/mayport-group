import Image from "next/image";
import Link from "next/link";

export type EditorialStory = { title: string; text: string; image: string; href: string; label?: string };

export function EditorialStoryCard({ story, index }: { story: EditorialStory; index: number }) {
  return <article className="mp-story-card">
    <div className="mp-story-body">
      <p className="mp-kicker">{String(index + 1).padStart(2, "0")} / Our capabilities</p>
      <h3>{story.title}</h3><p>{story.text}</p>
      <Link className="mp-arrow" href={story.href}>{story.label ?? "Explore capability"} <span aria-hidden="true">→</span></Link>
    </div>
    <div className="mp-story-media"><Image src={story.image} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
  </article>;
}
