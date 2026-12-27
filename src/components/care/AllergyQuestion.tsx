"use client";

import { useId, useState } from "react";
import FormError from "@/src/components/admin/FormError";
import CareIcon from "@/src/components/care/CareIcon";
import { splitAllergies } from "@/src/components/care/HealthForm";
import { useSaveHealthMutation } from "@/src/redux/features/patients/patientsApi";
import type { Patient } from "@/src/lib/careTypes";
import { getFirstName } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";

/** Asked once for each patient, before their first prescription. */
export default function AllergyQuestion({ patient, onAnswered }: { patient: Patient; onAnswered: () => void }) {
  const [saveHealth, { isLoading }] = useSaveHealthMutation();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const titleId = useId();

  const save = async (allergies: string[]) => {
    setError("");
    try {
      await saveHealth({
        id: patient._id,
        dateOfBirth: patient.dateOfBirth,
        conditions: patient.conditions,
        dailyMedicines: patient.dailyMedicines,
        isPregnant: patient.isPregnant,
        allergies,
      }).unwrap();
      onAnswered();
    } catch (failure) {
      setError(getErrorMessage(failure, "The answer was not saved. Please try again."));
    }
  };

  return (
    <section id="allergy-question" aria-labelledby={titleId} className="flex flex-wrap items-start gap-4 rounded-[20px] bg-amber p-5 text-brown">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-brown text-white">
        <CareIcon name="warn" size={24} />
      </span>
      <div className="min-w-0 flex-1 basis-70">
        <h3 id={titleId} className="text-[22px] leading-7 font-[450] tracking-tight">
          Does {getFirstName(patient.name)} have any allergies?
        </h3>
        <p className="mt-1">Ask once, and we warn you about risky medicines from then on.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save(splitAllergies(text));
          }}
          className="mt-4 flex flex-wrap gap-2"
        >
          <input
            aria-label="Allergies"
            placeholder="Such as penicillin"
            autoComplete="off"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="field w-auto min-w-0 flex-1 basis-50 text-foreground"
          />
          <button type="submit" disabled={isLoading || !text.trim()} className="site-button bg-brown text-white">
            Save allergy
          </button>
          <button type="button" disabled={isLoading || !!text.trim()} onClick={() => save([])} className="site-button border-[1.5px] border-brown">
            No known allergies
          </button>
        </form>
        <FormError message={error} />
      </div>
    </section>
  );
}
