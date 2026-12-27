"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import FormError from "@/src/components/admin/FormError";
import {
  useCreateServiceMutation,
  useDeleteServiceMutation,
  useUpdateServiceMutation,
} from "@/src/redux/features/services/servicesApi";
import type { Treatment, TreatmentInput } from "@/src/lib/adminTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getLines, getText } from "@/src/lib/formText";
import { toSlug } from "@/src/lib/slug";

export default function TreatmentForm({
  treatment,
  onClose,
}: {
  treatment?: Treatment;
  onClose: () => void;
}) {
  const [createTreatment, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateTreatment, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const [deleteTreatment, { isLoading: isDeleting }] = useDeleteServiceMutation();
  const [error, setError] = useState("");
  // Ids keep each step's typed text when another one is removed
  const [steps, setSteps] = useState(() =>
    (treatment?.process?.length ? treatment.process : [{ title: "", desc: "" }]).map(
      (step, id) => ({ ...step, id }),
    ),
  );
  const isBusy = isCreating || isUpdating || isDeleting;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data: TreatmentInput = {
      title: getText(form, "title"),
      description: getText(form, "description"),
      longDescription: getText(form, "longDescription"),
      priceRange: getText(form, "priceRange"),
      duration: getText(form, "duration"),
      benefits: getLines(form, "benefits"),
      process: steps.map(({ id }, index) => ({
        step: index + 1,
        title: getText(form, `title-${id}`),
        desc: getText(form, `desc-${id}`),
      })),
      status: form.has("isVisible") ? "active" : "inactive",
    };
    setError("");
    try {
      if (treatment) {
        // The page address stays the same, so links to it keep working
        await updateTreatment({ id: treatment._id, ...data }).unwrap();
      } else {
        await createTreatment({ ...data, slug: toSlug(data.title) }).unwrap();
      }
      toast.success(`${data.title} is saved`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The treatment was not saved. Please try again."));
    }
  };

  const remove = async () => {
    if (!treatment) return;
    setError("");
    try {
      await deleteTreatment(treatment._id).unwrap();
      toast.success(`${treatment.title} is deleted`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The treatment was not deleted. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="field-label">
        Name
        <input name="title" required defaultValue={treatment?.title} className="field" />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field-label">
          Price
          <input name="priceRange" required placeholder="$100 – $200" defaultValue={treatment?.priceRange} className="field" />
        </label>
        <label className="field-label">
          Time
          <input name="duration" required placeholder="45 min" defaultValue={treatment?.duration} className="field" />
        </label>
      </div>
      <label className="field-label">
        Short description
        <textarea name="description" required rows={3} defaultValue={treatment?.description} className="field" />
      </label>
      <label className="field-label">
        Full description
        <textarea name="longDescription" required rows={6} defaultValue={treatment?.longDescription} className="field" />
      </label>
      <label className="field-label">
        What the patient gets, one on each line
        <textarea name="benefits" required rows={5} defaultValue={treatment?.benefits?.join("\n")} className="field" />
      </label>
      <fieldset>
        <legend className="text-sm font-semibold">Steps of the visit</legend>
        <ol className="mt-2 flex flex-col gap-3">
          {steps.map(({ id, title, desc }, index) => (
            <li key={id} className="flex flex-col gap-2 rounded-xl bg-sand p-4">
              <div className="flex min-h-11 items-center justify-between">
                <span className="font-semibold">Step {index + 1}</span>
                {steps.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove step ${index + 1}`}
                    onClick={() => setSteps(steps.filter((step) => step.id !== id))}
                    className="text-button"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input name={`title-${id}`} aria-label={`Name of step ${index + 1}`} placeholder="Name" required defaultValue={title} className="field" />
              <textarea name={`desc-${id}`} aria-label={`What happens in step ${index + 1}`} placeholder="What happens" required rows={2} defaultValue={desc} className="field" />
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() =>
            setSteps([
              ...steps,
              { id: Math.max(...steps.map(({ id }) => id)) + 1, title: "", desc: "" },
            ])
          }
          className="site-button site-button-sm mt-3 bg-pale"
        >
          Add a step
        </button>
      </fieldset>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="isVisible" defaultChecked={treatment?.status !== "inactive"} className="admin-check" />
        Show on the website and in booking
      </label>
      <FormError message={error} />
      <button type="submit" disabled={isBusy} className="site-button bg-accent text-white">
        {isCreating || isUpdating ? "Saving" : "Save treatment"}
      </button>
      {treatment && (
        <ConfirmButton
          label="Delete treatment"
          confirmLabel="Delete for good"
          disabled={isBusy}
          onConfirm={remove}
          className="text-button self-center text-wine"
        />
      )}
    </form>
  );
}
