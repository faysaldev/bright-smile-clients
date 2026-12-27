"use client";

import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import MedicineList from "@/src/components/care/MedicineList";
import MedicineSearch from "@/src/components/care/MedicineSearch";
import {
  useDeleteDoseSetMutation,
  useSaveDoseSetMutation,
} from "@/src/redux/features/prescriptions/prescriptionsApi";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import type { Dose, DraftMedicine, Medicine } from "@/src/lib/careTypes";
import { getMissing, startDose, toDose } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";

/** Makes or changes a set of medicines the doctor often gives together. */
export default function SaveSetForm({
  id,
  name: savedName = "",
  items: savedItems,
  medicines,
  usual,
  onClose,
}: {
  id?: string;
  name?: string;
  items: DraftMedicine[];
  medicines: Medicine[];
  usual: Dose[];
  onClose: () => void;
}) {
  const [name, setName] = useState(savedName);
  const [items, setItems] = useState(savedItems);
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [save, { isLoading: isSaving }] = useSaveDoseSetMutation();
  const [remove, { isLoading: isDeleting }] = useDeleteDoseSetMutation();

  const handleSave = async () => {
    const incomplete = items.find(getMissing);
    if (!name.trim()) return setError("Give the set a name.");
    if (!items.length) return setError("Add at least one medicine.");
    if (incomplete) {
      setOpenId(incomplete.medicineId);
      return setError(`${incomplete.name}: ${getMissing(incomplete).toLowerCase()}.`);
    }
    setError("");
    try {
      await save({ id, name: name.trim(), medicines: items.map(toDose) }).unwrap();
      toast.success(`${name.trim()} is saved`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The set was not saved. Please try again."));
    }
  };

  const handleRemove = async () => {
    try {
      await remove(id!).unwrap();
      toast.success(`${savedName} is deleted`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The set was not deleted. Please try again."));
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <label className="field-label">
        Name
        <input value={name} maxLength={60} placeholder="Such as tooth infection" autoComplete="off" onChange={(event) => setName(event.target.value)} className="field" />
      </label>
      <MedicineSearch
        medicines={medicines.map((medicine) => ({ ...medicine, allergy: null }))}
        usual={usual}
        chosen={items.map(({ medicineId }) => medicineId)}
        onPick={(medicine) => {
          if (!items.some(({ medicineId }) => medicineId === medicine._id)) {
            setItems([...items, startDose(medicine, usual.find(({ medicineId }) => medicineId === medicine._id))]);
          }
          setOpenId(medicine._id);
        }}
      />
      <MedicineList items={items} medicines={[]} openId={openId} onOpen={setOpenId} onChange={setItems} />
      <FormError message={error} />
      <button type="button" disabled={isSaving || isDeleting} onClick={handleSave} className="site-button bg-accent text-white">
        {isSaving ? "Saving" : "Save set"}
      </button>
      {id && (
        <ConfirmButton
          label="Delete set"
          confirmLabel="Delete for good"
          disabled={isSaving || isDeleting}
          onConfirm={handleRemove}
          className="text-button self-center text-wine"
        />
      )}
    </div>
  );
}
