"use client";

import { useParams } from "next/navigation";
import ArticleEditor from "@/src/components/admin/ArticleEditor";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import { useGetArticleQuery } from "@/src/redux/features/blog/blogApi";

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { data: article, error, refetch } = useGetArticleQuery(id);
  const isGone = !!error && "status" in error && [400, 404].includes(Number(error.status));

  if (article) return <ArticleEditor key={id} article={article} />;
  return (
    <>
      <PageHeader title="Edit article" />
      <ListState
        isError={!!error && !isGone}
        onRetry={refetch}
        empty={isGone ? "This article does not exist any more." : undefined}
      />
    </>
  );
}
