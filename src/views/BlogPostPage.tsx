import Image from "next/image";
import Link from "next/link";
import BookLink from "@/src/components/site/BookLink";
import PageTitle from "@/src/components/site/PageTitle";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { PublicPost } from "@/src/lib/publicData";
import { getTeethImage } from "@/src/lib/treatments";

/** Drops the pasted colours and the spaces that stop lines from wrapping. */
const cleanContent = (html: string) =>
  html
    .replace(/&nbsp;|\u00a0/g, " ")
    .replace(/(<[^>]*?)\sstyle=("[^"]*"|'[^']*')/gi, "$1")
    .replace(/<p>(\s|<br\s*\/?>)*<\/p>/gi, "");

export default function BlogPostPage({
  post,
  others,
}: {
  post: PublicPost;
  others: { slug: string; title: string }[];
}) {
  const { author } = post;
  const date =
    post.publishDate &&
    new Date(post.publishDate).toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

  return (
    <article className="page-top lagoon-light">
      <div className="reading-progress" aria-hidden="true" />
      <header className="grid items-center gap-7 lg:grid-cols-[1fr_.96fr] lg:gap-[5vw]">
        <div className="space-y-6">
          <Link href="/blog" className="page-back">
            <ArrowLeft aria-hidden="true" size={18} />
            All articles
          </Link>
          <PageTitle className="text-[clamp(2.25rem,4.2vw,4.8rem)] leading-[1.05]">{post.title}</PageTitle>
          <div className="page-enter flex items-center gap-3">
            {author.avatar && (
              <Image
                src={author.avatar}
                alt=""
                width={48}
                height={48}
                className="size-12 rounded-full object-cover object-top"
              />
            )}
            <p>
              <strong className="font-semibold">{author.name}</strong>
              <br />
              <span className="text-mute">{date && date + " · "}{post.category}</span>
            </p>
          </div>
        </div>
        <div className="page-image aspect-[1.45]">
          <Image
            src={post.image || getTeethImage(`${post.category} ${post.title}`)}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 90vw"
            className={post.image ? "object-cover" : "object-contain p-6"}
          />
        </div>
      </header>
      <div className="mx-auto mt-12 grid max-w-285 gap-x-[7vw] gap-y-12 border-t border-foreground/20 pt-12 lg:mt-18 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          <div
            className="article max-w-170"
            dangerouslySetInnerHTML={{ __html: cleanContent(post.content) }}
          />
        </div>
        <aside className="flex flex-col gap-10 self-start lg:sticky lg:top-26">
          <div className="flex flex-col items-start gap-4 lagoon-deep rounded-3xl p-7">
            <h2 className="subhead">Ask a dentist about your teeth</h2>
            <p className="text-mist">
              The visit starts with a look. Then you hear which options fit.
            </p>
            <BookLink className="site-button bg-seafoam text-foreground">Book a visit <ArrowUpRight size={17} aria-hidden="true" /></BookLink>
          </div>
          {others.length > 0 && (
            <nav aria-labelledby="more-articles">
              <h2 id="more-articles" className="subhead">More to read</h2>
              <ul className="mt-3">
                {others.map(({ slug, title }) => (
                  <li key={slug}>
                    <Link
                      href={`/blog/${slug}`}
                      className="block border-t border-line py-4 font-medium underline-offset-4 hover:underline"
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </div>
    </article>
  );
}
