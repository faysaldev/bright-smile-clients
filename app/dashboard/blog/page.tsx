"use client";

import Image from "next/image";
import { PenLine } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import Chip from "@/src/components/admin/Chip";
import Filters from "@/src/components/admin/Filters";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import { useDelayed } from "@/src/hooks/useDelayed";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import { useGetArticlesQuery } from "@/src/redux/features/blog/blogApi";
import { isDraft } from "@/src/lib/articles";

const FILTERS = ["All", "Published", "Drafts"] as const;

export default function ArticlesPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [search, setSearch] = useState("");

  const text = useDelayed(search.trim());
  const { page, openPage, startAgain } = usePageNumber();
  const { data, currentData, isError, refetch } = useGetArticlesQuery({
    page,
    ...(filter !== "All" && { status: filter === "Drafts" ? "Draft" : "Published" }),
    ...(text && { search: text }),
  });
  const articles = data?.items;

  return (
    <>
      <PageHeader title="Articles">
        <Link href="/dashboard/blog/new" className="site-button site-button-sm bg-accent text-white">
          <PenLine size={18} aria-hidden="true" /> Write an article
        </Link>
      </PageHeader>
      <Filters
        label="Status"
        options={FILTERS}
        value={filter}
        onChange={(value) => {
          setFilter(value);
          startAgain();
        }}
        search={search}
        onSearch={(value) => {
          setSearch(value);
          startAgain();
        }}
        searchLabel="Search articles"
      />
      {!articles?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            articles &&
            (text || filter !== "All" ? "No article matches this search." : "There are no articles yet.")
          }
        />
      ) : (
        <div aria-busy={!currentData} className="admin-panel overflow-hidden">
          <table className="admin-table">
            <caption className="sr-only">Articles</caption>
            <thead>
              <tr>
                <th scope="col" className="w-2/5">Title</th>
                <th scope="col">Author</th>
                <th scope="col">Topic</th>
                <th scope="col" className="w-32">Status</th>
                <th scope="col" className="w-24"><span className="sr-only">Edit</span></th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article._id}>
                  <td>
                    <div className="flex items-center gap-3 font-semibold">
                      {article.image && (
                        <Image src={article.image} width={76} height={56} alt="" className="h-14 w-19 shrink-0 rounded-xl object-cover" />
                      )}
                      {article.title}
                    </div>
                  </td>
                  <td>{article.author.name}</td>
                  <td>{article.category}</td>
                  <td>
                    <Chip tone={isDraft(article) ? "open" : "good"}>
                      {isDraft(article) ? "Draft" : "Published"}
                    </Chip>
                  </td>
                  <td>
                    <Link
                      href={`/dashboard/blog/${article._id}`}
                      aria-label={`Edit ${article.title}`}
                      className="site-button site-button-sm bg-pale"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager list={data} label="articles" onOpen={openPage} />
    </>
  );
}
