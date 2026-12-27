import Image from "next/image";
import Link from "next/link";
import BookLink from "@/src/components/site/BookLink";
import PageSweep from "@/src/components/site/PageSweep";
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
    <article className="page-top relative isolate">
      <PageSweep />
      <header className="flex max-w-260 flex-col items-start gap-6">
        <Link href="/blog" className="py-2.5 text-[0.9375rem] underline underline-offset-4">
          All articles
        </Link>
        <h1 className="display text-[clamp(2.25rem,4.8vw,4.25rem)]">{post.title}</h1>
        <div className="flex items-center gap-3">
          {author.avatar && (
            <Image
              src={author.avatar}
              alt=""
              width={48}
              height={48}
              className="size-12 rounded-xl object-cover object-top"
            />
          )}
          <p>
            <strong className="font-semibold">{author.name}</strong>
            <br />
            <span className="text-mute">{date}</span>
          </p>
        </div>
      </header>
      <div className="mt-10 grid gap-x-18 gap-y-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0">
          <div className="panel relative mb-10 aspect-video overflow-hidden bg-foreground">
            <Image
              src={post.image || getTeethImage(`${post.category} ${post.title}`)}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 90vw"
              className={post.image ? "object-cover" : "object-contain p-6"}
            />
          </div>
          <div
            className="article max-w-170"
            dangerouslySetInnerHTML={{ __html: cleanContent(post.content) }}
          />
        </div>
        <aside className="flex flex-col gap-10 self-start">
          <div className="flex flex-col items-start gap-4 rounded-[1.25rem] bg-pale p-7">
            <h2 className="subhead">Ask a dentist about your teeth</h2>
            <p className="text-mute">
              The visit starts with a look. Then you hear which options fit.
            </p>
            <BookLink className="site-button bg-accent text-white">Book a visit</BookLink>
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
