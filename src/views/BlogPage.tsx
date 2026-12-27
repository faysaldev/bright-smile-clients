"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import BookingBanner from "@/src/components/site/BookingBanner";
import PageTitle from "@/src/components/site/PageTitle";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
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
      <section className="page-top lagoon-light">
        <div className="flex flex-wrap items-end justify-between gap-7">
          <div>
            <Eyebrow>Smile Cue blog</Eyebrow>
            <PageTitle accent="about teeth.">Straight answers</PageTitle>
          </div>
          <label className="page-search page-enter mb-2 sm:max-w-84">
            <Search size={21} aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
              aria-label="Search articles" placeholder="Search articles" />
          </label>
        </div>
        <div role="group" aria-label="Topic" className="mt-8 flex flex-wrap gap-2 border-b border-foreground/20 pb-6 lg:mt-12">
          {topics.map((name) => (
            <button key={name} type="button" aria-pressed={name === topic} onClick={() => setTopic(name)}
              className={cn("site-button site-button-sm border transition-colors max-sm:px-3",
                name === topic ? "border-foreground bg-foreground text-white" : "border-foreground/20 hover:border-accent")}>
              {name}
            </button>
          ))}
        </div>
        <p role="status" className={found.length > 0 ? "sr-only" : "lead mt-12"}>
          {found.length > 0
            ? `${found.length} ${found.length === 1 ? "article" : "articles"}`
            : posts.length > 0 ? "No articles match your search." : "There are no articles yet."}
        </p>
        {!found.length && posts.length > 0 && (
          <button className="page-link text-accent underline" onClick={() => { setTopic(ALL); setSearch(""); }}>Clear filters</button>
        )}
        <ul key={topic} className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2">
          {found.map((post, index) => (
            <li key={post._id} className={index === 0 ? "rise md:col-span-2" : found.length === 2 ? "page-reveal md:col-span-2" : "page-reveal"}>
              <Link href={`/blog/${post.slug}`} className={cn("group grid gap-5", (index === 0 || found.length === 2) && "lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-[5vw]")}>
                <div className="relative aspect-[1.7] overflow-hidden rounded-3xl bg-pale">
                  <Image src={post.image || getTeethImage(`${post.category} ${post.title}`)} alt="" fill priority={index === 0}
                    sizes="(min-width:1024px) 48vw,90vw"
                    className={cn("transition-[scale] duration-700 ease-out-quint group-hover:scale-105",
                      post.image ? "object-cover" : "object-contain p-6")} />
                </div>
                <div>
                  <p className="mb-3 text-sm font-medium text-accent">{post.category}</p>
                  <h2 className={index === 0 || found.length === 2 ? "headline-sm" : "subhead"}>{post.title}</h2>
                  <p className="mt-4 max-w-130 text-mute">{post.excerpt}</p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <span>By {post.author.name}</span>
                    <span className="flex items-center gap-2 font-semibold">Read article <Arrow className="transition-transform group-hover:translate-x-1" /></span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <BookingBanner />
    </>
  );
}
