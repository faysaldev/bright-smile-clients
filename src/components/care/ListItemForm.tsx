"use client";

import { useId, useMemo, useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import { useSaveListItemMutation } from "@/src/redux/features/catalog/catalogApi";
import type { MedicalTest, Medicine } from "@/src/lib/careTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";
import { formatLabel, LISTS, type ListType } from "@/src/lib/importList";
import { getValues } from "@/src/lib/searchList";

type Item = Medicine | MedicalTest;

const LONG = ["use", "caution", "purpose"];
const HELP: Record<string, string> = {
  generic: "Allergy warnings use the generic name, so please check the spelling.",
};

const read = (item: Item | undefined, name: string) =>
  (item as unknown as Record<string, string> | undefined)?.[name] ?? "";

/** Adds or changes one medicine or test, with the same columns as the file. */
export default function ListItemForm({
  type,
  item,
  items,
  startName = "",
  only,
  onSaved,
  children,
}: {
  type: ListType;
  item?: Item;
  /** The whole list, to offer what is already in use while typing */
  items: Item[];
  startName?: string;
  /** Show just these fields */
  only?: string[];
  onSaved: () => void;
  /** More buttons below Save */
  children?: React.ReactNode;
}) {
  const id = useId();
  const [save, { isLoading }] = useSaveListItemMutation();
  const [error, setError] = useState("");
  const fields = LISTS[type].fields.filter(({ name }) => !only || only.includes(name));
  const known = useMemo(
    () =>
      new Map(
        LISTS[type].fields
          .filter(({ name }) => !["name", "source", ...LONG].includes(name))
          .map(({ name }) => [name, getValues(items, (one) => read(one, name))]),
      ),
    [items, type],
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(fields.map(({ name }) => [name, getText(form, name)]));
    setError("");
    try {
      await save({ type, id: item?._id, data }).unwrap();
      toast.success(`${data.name} is saved`);
      onSaved();
    } catch (failure) {
      setError(getErrorMessage(failure, "This was not saved. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {fields.map(({ name, label, isRequired, max }) => {
        const props = {
          name,
          required: isRequired,
          maxLength: max,
          defaultValue: item ? read(item, name) : name === "name" ? startName : "",
          "aria-describedby": HELP[name] && `${id}-${name}-help`,
        };
        const options = known.get(name);
        return (
          <div key={name}>
            <label className="field-label">
              {formatLabel(label)}{!isRequired && " (optional)"}
              {LONG.includes(name) ? (
                <textarea rows={2} {...props} className="field" />
              ) : (
                <input
                  type={name === "source" ? "url" : "text"}
                  autoComplete="off"
                  list={options && `${id}-${name}`}
                  {...props}
                  className="field"
                />
              )}
            </label>
            {options && (
              <datalist id={`${id}-${name}`}>
                {options.map((option) => <option key={option} value={option} />)}
              </datalist>
            )}
            {HELP[name] && <p id={`${id}-${name}-help`} className="mt-2 text-sm text-mute">{HELP[name]}</p>}
          </div>
        );
      })}
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Saving" : "Save"}
      </button>
      {children}
    </form>
  );
}
