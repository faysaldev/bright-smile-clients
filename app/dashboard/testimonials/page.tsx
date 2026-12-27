"use client";

import { Plus, Star } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import Chip from "@/src/components/admin/Chip";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import StoryForm from "@/src/components/admin/StoryForm";
import {
  useGetStoriesQuery,
  useUpdateTestimonialMutation,
} from "@/src/redux/features/testimonials/testimonialsApi";
import type { Story } from "@/src/lib/adminTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";

export default function StoriesPage() {
  const { page, openPage } = usePageNumber();
  const { data, currentData, isError, refetch } = useGetStoriesQuery(page);
  const stories = data?.items;
  const [updateStory, { isLoading }] = useUpdateTestimonialMutation();
  const [editing, setEditing] = useState<Story | "new" | null>(null);

  const toggle = async ({ _id, name, status }: Story) => {
    const isHidden = status === "inactive";
    try {
      await updateStory({ id: _id, status: isHidden ? "active" : "inactive" }).unwrap();
      toast.success(`The story by ${name} is ${isHidden ? "visible" : "hidden"}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "The story did not change. Please try again."));
    }
  };

  return (
    <>
      <PageHeader title="Patient stories" subtitle="Only visible stories show on the home page">
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="site-button site-button-sm bg-accent text-white"
        >
          <Plus size={18} aria-hidden="true" /> Add story
        </button>
      </PageHeader>
      {!stories?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={stories && "Add what a patient told you about their visit."}
        />
      ) : (
        <ul aria-busy={!currentData} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stories.map((story) => {
            const { _id, name, role, text, avatar, status } = story;
            const isHidden = status === "inactive";
            return (
              <li key={_id} className="admin-panel flex flex-col gap-5 p-6">
                {Number.isFinite(story.rating) && (
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-accent">
                    <Star size={18} fill="currentColor" aria-hidden="true" />
                    {story.rating} <span className="sr-only">out of</span><span aria-hidden="true">/</span> 5
                  </p>
                )}
                <blockquote className="line-clamp-6 text-lg leading-snug">“{text}”</blockquote>
                <div className="mt-auto flex items-center gap-3">
                  {avatar && (
                    <Image src={avatar} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
                  )}
                  <p className="min-w-0">
                    <strong className="block font-semibold">{name}</strong>
                    <span className="text-mute">{role}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Chip tone={isHidden ? "calm" : "good"}>{isHidden ? "Hidden" : "Visible"}</Chip>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label={`Edit the story by ${name}`}
                      onClick={() => setEditing(story)}
                      className="site-button site-button-sm bg-pale"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      aria-label={`${isHidden ? "Show" : "Hide"} the story by ${name}`}
                      onClick={() => toggle(story)}
                      className="site-button site-button-sm bg-pale"
                    >
                      {isHidden ? "Show" : "Hide"}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Pager list={data} label="stories" onOpen={openPage} />
      {editing && (
        <Drawer
          title={editing === "new" ? "Add a story" : "Edit story"}
          onClose={() => setEditing(null)}
        >
          <StoryForm
            story={editing === "new" ? undefined : editing}
            onClose={() => setEditing(null)}
          />
        </Drawer>
      )}
    </>
  );
}
