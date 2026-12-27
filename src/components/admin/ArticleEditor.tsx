"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import FormError from "@/src/components/admin/FormError";
import PageHeader from "@/src/components/admin/PageHeader";
import PictureField from "@/src/components/admin/PictureField";
import {
  useCreatePostMutation,
  useDeletePostMutation,
  useUpdatePostMutation,
} from "@/src/redux/features/blog/blogApi";
import { useGetAllDoctorsQuery } from "@/src/redux/features/doctors/doctorsApi";
import type { Article, ArticleInput } from "@/src/lib/adminTypes";
import { getReadTime, isDraft, TOPICS } from "@/src/lib/articles";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { toSlug } from "@/src/lib/slug";

const ArticleText = dynamic(() => import("@/src/components/admin/ArticleText"), {
  ssr: false,
  loading: () => <div className="min-h-100" />,
});

const hasText = (html: string) => !!html.replace(/<[^>]*>/g, "").trim();

/** The first thing that is still missing, or nothing. */
const findProblem = ({ title, content, author, excerpt, image }: ArticleInput) => {
  if (!title) return "Give the article a title.";
  if (!hasText(content)) return "Write the text of the article.";
  if (!author.name) return "Choose the author.";
  if (!excerpt) return "Write a short summary.";
  if (!image) return "Choose a cover picture.";
  return "";
};

export default function ArticleEditor({ article }: { article?: Article }) {
  const router = useRouter();
  const { data: doctors } = useGetAllDoctorsQuery();
  const [createArticle, { isLoading: isCreating }] = useCreatePostMutation();
  const [updateArticle, { isLoading: isUpdating }] = useUpdatePostMutation();
  const [deleteArticle, { isLoading: isDeleting }] = useDeletePostMutation();

  const [title, setTitle] = useState(article?.title ?? "");
  const [content, setContent] = useState(article?.content ?? "");
  const [authorName, setAuthorName] = useState(article?.author.name ?? "");
  const [category, setCategory] = useState(article?.category ?? TOPICS[0]);
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [image, setImage] = useState(article?.image ?? "");
  const [error, setError] = useState("");

  const isPublished = !!article && !isDraft(article);
  const isBusy = isCreating || isUpdating || isDeleting;
  // Keep an author or topic that is no longer offered
  const authors = [
    ...new Set([
      ...(article ? [article.author.name] : []),
      ...(doctors?.map(({ name }) => name) ?? []),
    ]),
  ];
  const topics = [...new Set([...(article ? [article.category] : []), ...TOPICS])];

  const getAuthor = (): ArticleInput["author"] => {
    if (article?.author.name === authorName) {
      const { name, role = "", avatar = "" } = article.author;
      if (role && avatar) return { name, role, avatar };
    }
    const doctor = doctors?.find(({ name }) => name === authorName);
    return {
      name: authorName,
      role: doctor?.role ?? "",
      avatar: doctor?.image ?? "",
    };
  };

  const save = async (status: ArticleInput["status"]) => {
    const data: ArticleInput = {
      title: title.trim(),
      content,
      excerpt: excerpt.trim(),
      category,
      image,
      status,
      author: getAuthor(),
      readTime: getReadTime(content),
      tags: article?.tags?.length ? article.tags : [category],
      // The date on the website is the day it was first published
      ...(status === "Published" &&
        !isPublished && { publishDate: new Date().toISOString() }),
    };
    const problem = findProblem(data);
    setError(problem);
    if (problem) return;

    try {
      if (article) {
        // The page address stays the same, so links to it keep working
        await updateArticle({ id: article._id, ...data }).unwrap();
      } else {
        await createArticle({ ...data, slug: toSlug(data.title) }).unwrap();
      }
      toast.success(
        status === "Draft"
          ? "The draft is saved"
          : isPublished
            ? "The changes are saved"
            : "The article is published",
      );
      router.push("/admin-access/blog");
    } catch (failure) {
      setError(getErrorMessage(failure, "The article was not saved. Please try again."));
    }
  };

  const remove = async () => {
    if (!article) return;
    try {
      await deleteArticle(article._id).unwrap();
      toast.success("The article is deleted");
      router.push("/admin-access/blog");
    } catch (failure) {
      setError(getErrorMessage(failure, "The article was not deleted. Please try again."));
    }
  };

  return (
    <>
      <PageHeader title={article ? "Edit article" : "Write an article"}>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => save("Draft")}
          className="site-button site-button-sm bg-white"
        >
          {isPublished ? "Move to drafts" : "Save draft"}
        </button>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => save("Published")}
          className="site-button site-button-sm bg-accent text-white"
        >
          {isPublished ? "Save changes" : "Publish"}
        </button>
      </PageHeader>
      <div className="mb-5 empty:hidden">
        <FormError message={error} />
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section aria-label="Article" className="admin-panel p-[clamp(1.25rem,4vw,3.5rem)]">
          <label className="block text-[15px] text-mute">
            Title
            <textarea
              rows={1}
              placeholder="Article title"
              value={title}
              onChange={(event) => setTitle(event.target.value.replace(/\n/g, " "))}
              className="mt-2 block rounded-lg field-sizing-content placeholder:text-mute/80 w-full resize-none text-[clamp(1.75rem,3vw,2.625rem)] leading-[1.1] font-semibold tracking-tight text-foreground"
            />
          </label>
          <ArticleText value={content} onChange={setContent} />
        </section>
        <div className="flex flex-col gap-5">
          <section aria-label="About the article" className="admin-panel flex flex-col gap-5 p-6">
            <label className="field-label">
              Author
              <select value={authorName} onChange={(event) => setAuthorName(event.target.value)} className="field">
                <option value="" disabled>Choose a doctor</option>
                {authors.map((name) => <option key={name}>{name}</option>)}
              </select>
            </label>
            <label className="field-label">
              Topic
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="field">
                {topics.map((topic) => <option key={topic}>{topic}</option>)}
              </select>
            </label>
            <label className="field-label">
              Short summary
              <textarea rows={5} value={excerpt} onChange={(event) => setExcerpt(event.target.value)} className="field" />
            </label>
          </section>
          <section aria-label="Cover picture" className="admin-panel p-6">
            <PictureField label="Cover picture" value={image} onChange={setImage} />
          </section>
          {article && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-2">
              {isPublished && (
                <Link href={`/blog/${article.slug}`} target="_blank" className="text-button">
                  See it on the website
                </Link>
              )}
              <ConfirmButton
                label="Delete article"
                confirmLabel="Delete for good"
                disabled={isBusy}
                onConfirm={remove}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
