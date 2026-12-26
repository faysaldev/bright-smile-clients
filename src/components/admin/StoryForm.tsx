"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import FormError from "@/src/components/admin/FormError";
import PictureField from "@/src/components/admin/PictureField";
import {
  useAddTestimonialMutation,
  useDeleteTestimonialMutation,
  useUpdateTestimonialMutation,
} from "@/src/redux/features/testimonials/testimonialsApi";
import type { Story, StoryInput } from "@/src/lib/adminTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";

export default function StoryForm({
  story,
  onClose,
}: {
  story?: Story;
  onClose: () => void;
}) {
  const [addStory, { isLoading: isAdding }] = useAddTestimonialMutation();
  const [updateStory, { isLoading: isUpdating }] = useUpdateTestimonialMutation();
  const [deleteStory, { isLoading: isDeleting }] = useDeleteTestimonialMutation();
  const [avatar, setAvatar] = useState(story?.avatar ?? "");
  const [error, setError] = useState("");
  const isBusy = isAdding || isUpdating || isDeleting;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: StoryInput = {
      name: getText(form, "name"),
      role: getText(form, "role"),
      text: getText(form, "text"),
      rating: Number(form.get("rating")),
      status: form.has("isVisible") ? "active" : "inactive",
      ...(avatar && { avatar }),
    };
    setError("");
    try {
      if (story) await updateStory({ id: story._id, ...data }).unwrap();
      else await addStory(data).unwrap();
      toast.success(`The story by ${data.name} is saved`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The story was not saved. Please try again."));
    }
  };

  const remove = async () => {
    if (!story) return;
    setError("");
    try {
      await deleteStory(story._id).unwrap();
      toast.success(`The story by ${story.name} is deleted`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The story was not deleted. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="field-label">
        What the patient said
        <textarea name="text" required rows={6} defaultValue={story?.text} className="field" />
      </label>
      <label className="field-label">
        Name
        <input name="name" required defaultValue={story?.name} className="field" />
      </label>
      <label className="field-label">
        Who they are
        <input name="role" required placeholder="Teacher" defaultValue={story?.role} className="field" />
      </label>
      <label className="field-label">
        Rating
        <select name="rating" defaultValue={story?.rating ?? 5} className="field">
          {[5, 4, 3, 2, 1].map((rating) => (
            <option key={rating} value={rating}>{rating} out of 5</option>
          ))}
        </select>
      </label>
      <PictureField label="Photo (optional)" value={avatar} onChange={setAvatar} className="aspect-square max-w-60" />
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="isVisible" defaultChecked={story?.status !== "inactive"} className="admin-check" />
        Show on the home page
      </label>
      <FormError message={error} />
      <button type="submit" disabled={isBusy} className="site-button bg-accent text-white">
        {isAdding || isUpdating ? "Saving" : "Save story"}
      </button>
      {story && (
        <ConfirmButton
          label="Delete story"
          confirmLabel="Delete for good"
          disabled={isBusy}
          onConfirm={remove}
          className="text-button self-center text-wine"
        />
      )}
    </form>
  );
}
