"use client";

import { useState } from "react";
import CopyLinkButton from "@/src/components/admin/CopyLinkButton";
import FormError from "@/src/components/admin/FormError";
import { useAddWalkInMutation } from "@/src/redux/features/queue/queueApi";
import { useGetAllServicesQuery } from "@/src/redux/features/services/servicesApi";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";

export default function WalkInForm({
  doctorId,
  onClose,
}: {
  doctorId: string;
  onClose: () => void;
}) {
  const { data: services } = useGetAllServicesQuery();
  const [addWalkIn, { isLoading, data: added }] = useAddWalkInMutation();
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      await addWalkIn({
        doctorId,
        serviceId: getText(form, "serviceId"),
        name: getText(form, "name"),
        phone: getText(form, "phone"),
        email: getText(form, "email"),
        isNewPatient: form.has("isNewPatient"),
      }).unwrap();
    } catch (failure) {
      setError(getErrorMessage(failure, "The patient could not be added. Please try again."));
    }
  };

  if (added) {
    return (
      <div role="status" className="flex flex-col gap-6">
        <div className="rounded-3xl bg-foam p-8">
          <p>The patient is number</p>
          <p className="mt-3 text-[7rem] leading-[0.85] font-semibold tracking-tighter text-accent">
            {added.serial}
          </p>
        </div>
        <CopyLinkButton token={added.trackingToken} />
        <button type="button" onClick={onClose} className="site-button bg-accent text-white">
          Back to the queue
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="field-label">
        Patient name
        <input name="name" required autoComplete="off" className="field" />
      </label>
      <label className="field-label">
        Phone
        <input name="phone" type="tel" required autoComplete="off" className="field" />
      </label>
      <label className="field-label">
        Email (optional)
        <input name="email" type="email" autoComplete="off" className="field" />
      </label>
      <label className="field-label">
        Treatment
        <select name="serviceId" required defaultValue="" className="field">
          <option value="" disabled>Choose a treatment</option>
          {services?.map(({ _id, title }) => (
            <option key={_id} value={_id}>{title}</option>
          ))}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="isNewPatient" defaultChecked className="admin-check" />
        This is their first visit
      </label>
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Adding" : "Add to queue"}
      </button>
    </form>
  );
}
