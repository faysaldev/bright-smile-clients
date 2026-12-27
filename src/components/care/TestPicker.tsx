"use client";

import { useState } from "react";
import CareIcon from "@/src/components/care/CareIcon";
import { CheckMark } from "@/src/components/care/Choice";
import SearchField from "@/src/components/care/SearchField";
import type { MedicalTest } from "@/src/lib/careTypes";
import { formatTeeth } from "@/src/lib/doses";

const SHOWN = 9;

export default function TestPicker({
  tests,
  value,
  teeth,
  onChange,
}: {
  tests: MedicalTest[];
  value: string[];
  teeth: number[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [isAll, setIsAll] = useState(false);
  const text = search.trim().toLowerCase();
  const found = tests.filter(({ name, kind, place }) => `${name} ${kind} ${place}`.toLowerCase().includes(text));
  // Chosen tests always stay in sight
  const shown = isAll || text ? found : found.filter(({ _id }, index) => index < SHOWN || value.includes(_id));

  if (!tests.length) {
    return <p className="rounded-[18px] bg-pale px-5 py-8 text-center">There are no tests yet. Ask the super admin to add them.</p>;
  }
  return (
    <>
      <SearchField label="Find a test" placeholder="Search X-rays and lab tests" value={search} onChange={setSearch} />
      {found.length === 0 && <p>This is not in the clinic list. Ask the super admin to add it.</p>}
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        {shown.map(({ _id, name, kind, place, preparation }) => {
          const isOn = value.includes(_id);
          const forTooth = isOn && teeth.length > 0 && /\btooth\b/i.test(name);
          return (
            <li key={_id} className="flex">
              <button
                type="button"
                aria-pressed={isOn}
                onClick={() => onChange(isOn ? value.filter((id) => id !== _id) : [...value, _id])}
                className="flex min-h-42 w-full flex-col justify-between gap-5 rounded-[18px] bg-pale p-4 text-left transition-colors duration-300 hover:bg-foam aria-pressed:bg-seafoam"
              >
                <span className="flex w-full items-start justify-between">
                  <span className="flex size-12 items-center justify-center rounded-[14px] bg-white text-accent">
                    <CareIcon name={kind === "Lab" ? "drop" : "scan"} size={26} />
                  </span>
                  <CheckMark isOn={isOn} />
                </span>
                <span className="max-w-full">
                  <span className="block text-lg leading-snug font-medium tracking-tight wrap-break-word">{name.replace(/x-ray/gi, (match) => match.replace("-", "\u2011"))}</span>
                  <span className={`mt-1 block text-sm ${isOn ? "" : "text-mute"}`}>
                    {place}
                    {(forTooth || preparation) && <br />}
                    {forTooth ? formatTeeth(teeth) : preparation}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {found.length > shown.length && (
        <button type="button" onClick={() => setIsAll(true)} className="site-button site-button-sm self-start bg-pale">
          Show all {found.length} tests
        </button>
      )}
    </>
  );
}
