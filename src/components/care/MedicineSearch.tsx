"use client";

import { useState } from "react";
import CareIcon, { getFormIcon } from "@/src/components/care/CareIcon";
import SearchField from "@/src/components/care/SearchField";
import type { Dose, Medicine } from "@/src/lib/careTypes";
import { describeDoseAndDays } from "@/src/lib/doses";
import { cn } from "@/src/lib/utils";

const RESULTS = 30;
const GROUPS = 6;

/** The groups with the most medicines, as shortcuts. */
const getTopGroups = (medicines: Medicine[]) => {
  const counts = new Map<string, number>();
  for (const { group } of medicines) counts.set(group, (counts.get(group) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, GROUPS).map(([group]) => group);
};

export default function MedicineSearch({
  medicines,
  usual,
  chosen,
  patientName,
  onPick,
}: {
  medicines: Medicine[];
  /** How this doctor last prescribed each medicine */
  usual: Dose[];
  chosen: string[];
  /** For the allergy warning */
  patientName?: string;
  onPick: (medicine: Medicine) => void;
}) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("All");
  const [isBrowsing, setIsBrowsing] = useState(false);
  const text = search.trim().toLowerCase();
  const isOpen = isBrowsing || !!text;

  const close = () => {
    setSearch("");
    setGroup("All");
    setIsBrowsing(false);
  };

  const found = isOpen
    ? medicines
        .filter(
          (medicine) =>
            (group === "All" || medicine.group === group) &&
            `${medicine.name} ${medicine.strength} ${medicine.group}`.toLowerCase().includes(text),
        )
        // Names that begin with the text come first
        .sort(
          (a, b) =>
            Number(b.name.toLowerCase().startsWith(text)) - Number(a.name.toLowerCase().startsWith(text)),
        )
    : [];

  return (
    <div className="flex flex-col gap-4">
      <SearchField label="Add a medicine" placeholder="Search medicines" value={search} onChange={setSearch}>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => (isOpen ? close() : setIsBrowsing(true))}
          className="site-button site-button-sm bg-foreground text-white"
        >
          {isOpen ? "Close" : "Browse all"}
        </button>
      </SearchField>
      {isOpen && (
        <div className="flex flex-col gap-3 rounded-[20px] bg-pale p-4.5 pb-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Medicine group" className="flex flex-wrap gap-2">
              {["All", ...getTopGroups(medicines)].map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === group}
                  onClick={() => setGroup(option)}
                  className="site-button site-button-sm bg-white aria-pressed:bg-foreground aria-pressed:text-white"
                >
                  {option}
                </button>
              ))}
            </div>
            <p role="status" className="ml-auto text-sm text-mute">
              {found.length} {found.length === 1 ? "medicine" : "medicines"}
            </p>
          </div>
          {found.length === 0 ? (
            <p className="border-t px-1 py-5">This is not in the clinic list. Ask the super admin to add it.</p>
          ) : (
            <ul>
              {found.slice(0, RESULTS).map((medicine) => (
                <li key={medicine._id} className="border-t">
                  <Result
                    medicine={medicine}
                    text={text}
                    usual={usual.find(({ medicineId }) => medicineId === medicine._id)}
                    isChosen={chosen.includes(medicine._id)}
                    patientName={patientName}
                    onPick={() => {
                      close();
                      onPick(medicine);
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
          {found.length > RESULTS && (
            <p className="border-t px-1 py-4 text-sm text-mute">
              {found.length - RESULTS} more. Type a few letters to find the one you need.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function Result({
  medicine: { name, strength, form, group, allergy },
  text,
  usual,
  isChosen,
  patientName,
  onPick,
}: {
  medicine: Medicine;
  text: string;
  usual?: Dose;
  isChosen: boolean;
  patientName?: string;
  onPick: () => void;
}) {
  const at = text ? name.toLowerCase().indexOf(text) : -1;
  return (
    <button type="button" onClick={onPick} className="flex w-full items-center gap-3.5 rounded-xl px-1 py-3.5 text-left">
      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-[14px]", allergy ? "bg-rose text-wine" : "bg-foam text-accent")}>
        <CareIcon name={getFormIcon(form)} size={24} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-snug tracking-tight wrap-break-word">
          {at < 0 ? (
            name
          ) : (
            <>
              {name.slice(0, at)}
              <mark className="bg-transparent font-semibold text-accent underline underline-offset-3">{name.slice(at, at + text.length)}</mark>
              {name.slice(at + text.length)}
            </>
          )}{" "}
          {strength}
        </span>
        <span className="mt-0.5 block text-sm text-mute">{form}, {group}</span>
        {allergy ? (
          <span className="mt-0.5 block text-sm font-medium text-wine">
            {patientName} is allergic to {allergy.toLowerCase()}
          </span>
        ) : (
          usual && <span className="mt-0.5 block text-sm text-mute">Last time you gave {describeDoseAndDays(usual).replace(/^\w/, (letter) => letter.toLowerCase())}</span>
        )}
      </span>
      {isChosen ? (
        <span className="chip rounded-full bg-seafoam px-3.5 py-2">Added</span>
      ) : (
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", allergy ? "bg-rose text-wine" : "bg-foreground text-white")}>
          <CareIcon name={allergy ? "warn" : "plus"} />
        </span>
      )}
    </button>
  );
}
