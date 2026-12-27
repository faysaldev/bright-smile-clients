"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import BookingBanner from "@/src/components/site/BookingBanner";
import PageSweep from "@/src/components/site/PageSweep";
import type { PublicPost } from "@/src/lib/publicData";
import { getTeethImage } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";

const ALL = "All";
export type PostCard = Omit<PublicPost, "content">;

export default function BlogPage({ posts }: { posts: PostCard[] }) {
  const [topic, setTopic] = useState(ALL);
  const [search, setSearch] = useState("");
  const topics = [ALL, ...new Set(posts.map((post) => post.category))];
  const words = search.trim().toLowerCase();
  const found = posts.filter(
    ({ title, excerpt, category }) =>
      (topic === ALL || category === topic) &&
      `${title} ${excerpt} ${category}`.toLowerCase().includes(words),
  );

  return (
    <>
      <section className="page-top relative isolate">
        <PageSweep />
        <div className="flex flex-wrap items-end justify-between gap-8">
          <h1 className="display max-w-205">Straight answers about teeth</h1>
          <label className="field-label w-full sm:w-80">
            Search articles
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Braces, checkups"
              className="field"
            />
          </label>
        </div>
        <div role="group" aria-label="Topic" className="mt-8 flex flex-wrap gap-2">
          {topics.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === topic}
              onClick={() => setTopic(name)}
              className={cn(
                "site-button site-button-sm",
                name === topic ? "bg-foreground text-white" : "bg-pale",
              )}
            >
              {name}
            </button>
          ))}
        </div>
        <p role="status" className={found.length > 0 ? "sr-only" : "lead mt-12"}>
          {found.length > 0
            ? `${found.length} articles`
            : posts.length > 0
              ? "No article matches. Try another word or topic."
              : "There are no articles yet."}
        </p>
        <ul className="mt-8 grid gap-5 lg:grid-cols-2">
          {found.map((post, index) => (
            <li key={post._id} className="flex">
              <Link
                href={`/blog/${post.slug}`}
                className={cn(
                  "panel group flex w-full flex-col overflow-hidden",
                  index % 3 === 0 ? "bg-foreground text-white" : "bg-foam",
                )}
              >
                <span className="relative m-3 mb-0 aspect-16/10 overflow-hidden rounded-[1.25rem]">
                  <Image
                    src={post.image || getTeethImage(`${post.category} ${post.title}`)}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes="(min-width: 1024px) 45vw, 90vw"
                    className={cn(
                      "transition-[scale] duration-700 ease-out-quint group-hover:scale-103",
                      post.image ? "object-cover" : "object-contain p-6",
                    )}
                  />
                </span>
                <span className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
                  <h2 className="headline-sm">{post.title}</h2>
                  <span className={index % 3 === 0 ? undefined : "text-mute"}>{post.excerpt}</span>
                  <span className="mt-auto pt-4 font-semibold">
                    {post.author.name}, {post.category}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <BookingBanner />
    </>
  );
}
