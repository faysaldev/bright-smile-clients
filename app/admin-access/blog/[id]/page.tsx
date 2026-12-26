"use client";

import { useParams } from "next/navigation";
import ArticleEditor from "@/src/components/admin/ArticleEditor";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import { useGetAllPostsQuery } from "@/src/redux/features/blog/blogApi";
import { ALL_ARTICLES } from "@/src/lib/articles";

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isError, refetch } = useGetAllPostsQuery(ALL_ARTICLES);
  const article = data?.posts.find(({ _id }) => _id === id);

  if (article) return <ArticleEditor key={id} article={article} />;
  return (
    <>
      <PageHeader title="Edit article" />
      <ListState
        isError={isError}
        onRetry={refetch}
        empty={data && "This article does not exist any more."}
      />
    </>
  );
}
