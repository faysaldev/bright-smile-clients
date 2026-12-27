import Image from "next/image";
import Link from "next/link";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import type { PublicPost } from "@/src/lib/publicData";
import { getTeethImage } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export default function LatestArticles({ posts }: { posts: PublicPost[] }) {
  return (
    <section className="section">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow>Our blog</Eyebrow>
          <h2 className="headline">
            Straight answers
            <br />
            about teeth
          </h2>
        </div>
        <Link href="/blog" className="site-button bg-foreground text-white">
          All articles
          <Arrow />
        </Link>
      </div>
      <ul className="mt-12 grid gap-4 lg:mt-14 lg:grid-cols-2">
        {posts.map(({ _id, slug, title, excerpt, category, image, publishDate }) => (
          <li key={_id} className="flex">
            <Link href={`/blog/${slug}`} className="group flex w-full flex-col gap-5">
              <span className="relative aspect-[2.05] overflow-hidden rounded-[1.25rem] bg-pale">
                <Image
                  src={image || getTeethImage(`${category} ${title}`)}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 45vw, 92vw"
                  className={cn(
                    "transition-[scale] duration-700 ease-out-quint group-hover:scale-103",
                    image ? "object-cover" : "object-contain p-6",
                  )}
                />
              </span>
              <span className="flex flex-col gap-3 pb-4">
                <span className="text-sm text-mute">{publishDate ? formatDate(publishDate) : category}</span>
                <h3 className="text-2xl leading-tight tracking-tight">{title}</h3>
                <span className="line-clamp-2 text-mute">{excerpt}</span>
                <span className="mt-auto flex items-center gap-2 pt-3 font-medium">
                  Read more
                  <Arrow className="transition-transform duration-500 ease-out-quint group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
