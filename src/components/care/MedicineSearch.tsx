"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import Drawer from "@/src/components/admin/Drawer";
import CareIcon, { getFormIcon } from "@/src/components/care/CareIcon";
import ListItemForm from "@/src/components/care/ListItemForm";
import SearchField from "@/src/components/care/SearchField";
import {
  useDeleteListItemsMutation,
  useGetSavedMedicinesQuery,
  useSetMedicineSavedMutation,
} from "@/src/redux/features/catalog/catalogApi";
import type { Dose, Medicine } from "@/src/lib/careTypes";
import { describeDoseAndDays, describeMedicine, formatMedicine } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getGroup, getValues, getWords, searchList } from "@/src/lib/searchList";
import { cn } from "@/src/lib/utils";

const RESULTS = 30;
const VIEWS = ["All medicines", "Saved", "Added by me"] as const;
const OWN_FIELDS = ["name", "generic", "strength", "form", "manufacturer", "category", "caution"];

type View = (typeof VIEWS)[number];

const EMPTY: Record<View, string> = {
  "All medicines": "The clinic list is empty. Ask the super admin to import the medicines, or add your own.",
  Saved: "Tap the star next to a medicine to keep it here.",
  "Added by me": "Medicines you add yourself appear here. The super admin sees them too.",
};

interface Props {
  medicines: Medicine[];
  /** How this doctor last prescribed each medicine */
  usual: Dose[];
  chosen?: string[];
  /** For the allergy warning */
  patientName?: string;
  /** Leave out to only look around, save and add */
  onPick?: (medicine: Medicine) => void;
}

/** Opens the window where a doctor finds, saves and adds medicines. */
export default function MedicineSearch(props: Props) {
  const [view, setView] = useState<View | null>(null);
  return (
    <>
      {props.onPick ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setView("All medicines")}
            className="flex min-h-14.5 flex-1 basis-70 items-center gap-3 rounded-full border-[1.5px] border-foreground bg-white px-5 text-left text-[17px] text-mute"
          >
            <span className="text-foreground"><CareIcon name="search" /></span>
            Search medicines
          </button>
          <button type="button" onClick={() => setView("Saved")} className="site-button min-h-14.5 bg-foam">
            <CareIcon name="star" size={20} />
            My saved medicines
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setView("Saved")} className="site-button site-button-sm bg-white">
          <CareIcon name="star" size={18} />
          My medicines
        </button>
      )}
      {view && <SearchWindow {...props} startView={view} onClose={() => setView(null)} />}
    </>
  );
}

function SearchWindow({
  medicines,
  usual,
  chosen = [],
  patientName,
  onPick,
  startView,
  onClose,
}: Props & { startView: View; onClose: () => void }) {
  const [view, setView] = useState(startView);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [rows, setRows] = useState(RESULTS);
  const [editing, setEditing] = useState<Medicine | "new" | null>(null);
  const { data: saved = [], isError } = useGetSavedMedicinesQuery();
  const [setSaved] = useSetMedicineSavedMutation();
  const [remove, { isLoading: isDeleting }] = useDeleteListItemsMutation();

  if (editing) {
    const own = editing === "new" ? undefined : editing;
    const goBack = () => {
      setSearch("");
      setCategory("");
      setView("Added by me");
      setEditing(null);
    };
    return (
      <Drawer isCentered title={own ? "Edit my medicine" : "Add my own medicine"} onClose={onClose}>
        <button type="button" onClick={() => setEditing(null)} className="text-button -mt-3 self-start">Back to the search</button>
        <ListItemForm
          type="medicines"
          item={own}
          items={medicines}
          startName={search.trim()}
          only={OWN_FIELDS}
          onSaved={goBack}
        >
          {own && (
            <ConfirmButton
              label="Delete my medicine"
              confirmLabel="Delete for good"
              disabled={isDeleting}
              className="text-button self-center text-wine"
              onConfirm={async () => {
                try {
                  await remove({ type: "medicines", ids: [own._id] }).unwrap();
                  toast.success(`${own.name} is deleted`);
                  goBack();
                } catch (error) {
                  toast.error(getErrorMessage(error, "This was not deleted. Please try again."));
                }
              }}
            />
          )}
        </ListItemForm>
      </Drawer>
    );
  }

  const inView = medicines.filter(
    ({ _id, doctorId }) =>
      view === "All medicines" || (view === "Saved" ? saved.includes(_id) : !!doctorId),
  );
  const found = searchList(
    category ? inView.filter((medicine) => medicine.category === category) : inView,
    search,
  );

  const star = async ({ _id: id, name }: Medicine) => {
    try {
      await setSaved({ id, isSaved: !saved.includes(id) }).unwrap();
    } catch (error) {
      toast.error(getErrorMessage(error, `${name} did not change. Please try again.`));
    }
  };

  return (
    <Drawer isCentered title={onPick ? "Add a medicine" : "My medicines"} onClose={onClose}>
      <div className="flex flex-1 flex-col gap-4">
        {/* Stays in sight above a long list */}
        <div className="sticky top-0 z-10 -my-2 bg-white py-2">
          <SearchField
            label="Search medicines"
            placeholder="Brand, generic name or company"
            autoFocus
            value={search}
            onChange={(value) => {
              setSearch(value);
              setRows(RESULTS);
            }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
            {VIEWS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === view}
                onClick={() => {
                  setView(option);
                  setRows(RESULTS);
                }}
                className="site-button site-button-sm bg-pale aria-pressed:bg-foreground aria-pressed:text-white"
              >
                {option === "Saved" && <CareIcon name="star" size={17} isFilled={option === view} />}
                {option}
              </button>
            ))}
          </div>
          <select
            aria-label="Category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setRows(RESULTS);
            }}
            className="field w-full sm:ml-auto sm:w-56"
          >
            <option value="">All categories</option>
            {getValues(medicines, getGroup).map((option) => <option key={option}>{option}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm text-mute">
            {found.length.toLocaleString("en-US")} {found.length === 1 ? "medicine" : "medicines"}
          </p>
          <button type="button" onClick={() => setEditing("new")} className="text-button">
            Add my own medicine
          </button>
        </div>
        {found.length === 0 ? (
          <p className="rounded-[18px] bg-pale px-5 py-8 text-center text-balance">
            {view === "Saved" && isError
              ? "Your saved medicines did not load. Close this and try again."
              : inView.length
                ? "Nothing matches. Check the spelling, or add it as your own medicine."
                : EMPTY[view]}
          </p>
        ) : (
          <ul className="-mt-2">
            {found.slice(0, rows).map((medicine) => (
              <Result
                key={medicine._id}
                medicine={medicine}
                word={getWords(search)[0] ?? ""}
                usual={usual.find(({ medicineId }) => medicineId === medicine._id)}
                isChosen={chosen.includes(medicine._id)}
                isSaved={saved.includes(medicine._id)}
                patientName={patientName}
                onStar={() => star(medicine)}
                onEdit={medicine.doctorId ? () => setEditing(medicine) : undefined}
                onPick={
                  onPick &&
                  (() => {
                    onClose();
                    onPick(medicine);
                  })
                }
              />
            ))}
          </ul>
        )}
        {found.length > rows && (
          <button type="button" onClick={() => setRows(rows + RESULTS)} className="site-button site-button-sm self-center bg-pale">
            Show more medicines
          </button>
        )}
      </div>
    </Drawer>
  );
}

function Result({
  medicine,
  word,
  usual,
  isChosen,
  isSaved,
  patientName,
  onStar,
  onEdit,
  onPick,
}: {
  medicine: Medicine;
  word: string;
  usual?: Dose;
  isChosen: boolean;
  isSaved: boolean;
  patientName?: string;
  onStar: () => void;
  onEdit?: () => void;
  onPick?: () => void;
}) {
  const { name, strength, form, manufacturer, caution, allergy } = medicine;
  const at = word ? name.toLowerCase().indexOf(word) : -1;
  const details = (
    <>
      <span className={cn("flex size-12 shrink-0 max-sm:hidden items-center justify-center rounded-[14px]", allergy ? "bg-rose text-wine" : "bg-foam text-accent")}>
        <CareIcon name={getFormIcon(form)} size={24} />
      </span>
      <span className="min-w-0 flex-1 text-sm text-mute">
        <span className="block text-[17px] leading-snug tracking-tight text-foreground wrap-break-word">
          {at < 0 ? (
            name
          ) : (
            <>
              {name.slice(0, at)}
              <mark className="bg-transparent font-semibold text-accent underline underline-offset-3">{name.slice(at, at + word.length)}</mark>
              {name.slice(at + word.length)}
            </>
          )}{" "}
          {strength}
        </span>
        <span className="mt-0.5 block wrap-break-word">{describeMedicine(medicine)}</span>
        {manufacturer && <span className="block wrap-break-word">{manufacturer}</span>}
        {allergy ? (
          <span className="mt-0.5 block font-medium text-wine">
            {patientName} is allergic to {allergy.toLowerCase()}
          </span>
        ) : (
          usual && <span className="mt-0.5 block text-foreground">Last time you gave {describeDoseAndDays(usual).replace(/^\w/, (letter) => letter.toLowerCase())}</span>
        )}
        {caution && <span className="mt-0.5 block text-brown">{caution}</span>}
      </span>
    </>
  );
  return (
    <li className="flex items-center gap-1 border-t sm:gap-2">
      {onPick ? (
        <button type="button" onClick={onPick} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl py-3.5 text-left sm:gap-3.5 sm:px-1">
          {details}
          {isChosen ? (
            <span className="chip rounded-full bg-seafoam px-3.5 py-2">Added</span>
          ) : (
            <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", allergy ? "bg-rose text-wine" : "bg-foreground text-white")}>
              <CareIcon name={allergy ? "warn" : "plus"} />
            </span>
          )}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3.5 px-1 py-3.5">{details}</div>
      )}
      {onEdit && (
        <button type="button" aria-label={`Edit ${formatMedicine(medicine)}`} onClick={onEdit} className="flex size-11 shrink-0 items-center justify-center rounded-full text-accent hover:bg-pale">
          <CareIcon name="edit" />
        </button>
      )}
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={`Save ${formatMedicine(medicine)}, ${form}`}
        onClick={onStar}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-accent hover:bg-pale"
      >
        <CareIcon name="star" isFilled={isSaved} />
      </button>
    </li>
  );
}
