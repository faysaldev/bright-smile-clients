"use client";

import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import { useSaveListItemMutation } from "@/src/redux/features/catalog/catalogApi";
import {
  FORMS,
  KINDS,
  PLACES,
  type MedicalTest,
  type MedicalTestInput,
  type Medicine,
  type MedicineInput,
} from "@/src/lib/careTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";
import type { ListType } from "@/src/lib/importList";

/** Adds or changes one medicine or test. */
export default function ListItemForm({
  type,
  item,
  groups,
  onClose,
}: {
  type: ListType;
  item?: Medicine | MedicalTest;
  /** Groups already in use, offered while typing */
  groups: string[];
  onClose: () => void;
}) {
  const [save, { isLoading }] = useSaveListItemMutation();
  const [error, setError] = useState("");
  const medicine = item as Medicine | undefined;
  const test = item as MedicalTest | undefined;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const names = type === "medicines" ? ["name", "strength", "form", "group"] : ["name", "kind", "place", "preparation"];
    const data = Object.fromEntries(names.map((name) => [name, getText(form, name)]));
    setError("");
    try {
      await save({
        type,
        id: item?._id,
        data: data as unknown as MedicineInput | MedicalTestInput,
      }).unwrap();
      toast.success(`${data.name} is saved`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "This was not saved. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="field-label">
        Name
        <input name="name" required maxLength={120} autoComplete="off" defaultValue={item?.name} className="field" />
      </label>
      {type === "medicines" ? (
        <>
          <label className="field-label">
            Strength
            <input name="strength" required maxLength={60} placeholder="Such as 400 mg" autoComplete="off" defaultValue={medicine?.strength} className="field" />
          </label>
          <Options name="form" label="Form" options={FORMS} value={medicine?.form} />
          <div>
            <label className="field-label">
              Group
              <input name="group" required maxLength={60} list="medicine-groups" placeholder="Such as Penicillin" autoComplete="off" defaultValue={medicine?.group} aria-describedby="group-help" className="field" />
            </label>
            <datalist id="medicine-groups">
              {groups.map((group) => <option key={group} value={group} />)}
            </datalist>
            <p id="group-help" className="mt-2 text-sm text-mute">
              Allergy warnings use the group, so please check it with a dentist.
            </p>
          </div>
        </>
      ) : (
        <>
          <Options name="kind" label="Kind" options={KINDS} value={test?.kind} />
          <Options name="place" label="Where" options={PLACES} value={test?.place} />
          <label className="field-label">
            How to prepare (optional)
            <input name="preparation" maxLength={200} placeholder="Such as nothing to eat for 8 hours" autoComplete="off" defaultValue={test?.preparation} className="field" />
          </label>
        </>
      )}
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Saving" : "Save"}
      </button>
    </form>
  );
}

function Options({ name, label, options, value = "" }: { name: string; label: string; options: readonly string[]; value?: string }) {
  return (
    <label className="field-label">
      {label}
      <select name={name} required defaultValue={value} className="field">
        <option value="" disabled>Choose one</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}
