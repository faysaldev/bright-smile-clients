"use client";

import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import { useSaveHealthMutation } from "@/src/redux/features/patients/patientsApi";
import type { Patient } from "@/src/lib/careTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";
import { toDayString } from "@/src/lib/appointmentDate";

export const splitAllergies = (text: string) =>
  text.split(/[,\n]/).map((allergy) => allergy.trim()).filter(Boolean);

export default function HealthForm({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  const [saveHealth, { isLoading }] = useSaveHealthMutation();
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      await saveHealth({
        id: patient._id,
        dateOfBirth: getText(form, "dateOfBirth"),
        allergies: splitAllergies(getText(form, "allergies")),
        conditions: getText(form, "conditions"),
        dailyMedicines: getText(form, "dailyMedicines"),
        isPregnant: form.has("isPregnant"),
      }).unwrap();
      toast.success("Health notes saved");
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The health notes were not saved. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label className="field-label">
          Allergies
          <textarea name="allergies" rows={2} aria-describedby="allergy-help" defaultValue={patient.allergies.join(", ")} className="field" />
        </label>
        <p id="allergy-help" className="mt-2 text-sm text-mute">
          Put a comma between them, such as penicillin, latex. Leave this empty only if the patient says they have none.
        </p>
      </div>
      <label className="field-label">
        Date of birth
        <input name="dateOfBirth" type="date" min="1900-01-01" max={toDayString(new Date())} defaultValue={patient.dateOfBirth} className="field" />
      </label>
      <label className="field-label">
        Conditions
        <textarea name="conditions" rows={2} maxLength={500} placeholder="Such as diabetes or a heart valve" defaultValue={patient.conditions} className="field" />
      </label>
      <label className="field-label">
        Medicines they take every day
        <textarea name="dailyMedicines" rows={2} maxLength={500} defaultValue={patient.dailyMedicines} className="field" />
      </label>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="isPregnant" defaultChecked={patient.isPregnant} className="admin-check" />
        Pregnant
      </label>
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Saving" : "Save health notes"}
      </button>
    </form>
  );
}
