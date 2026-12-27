"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import FormError from "@/src/components/admin/FormError";
import PictureField from "@/src/components/admin/PictureField";
import {
  useCreateDoctorMutation,
  useDeleteDoctorMutation,
  useUpdateDoctorMutation,
} from "@/src/redux/features/doctors/doctorsApi";
import type { DoctorInput } from "@/src/lib/adminTypes";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getLines, getText } from "@/src/lib/formText";
import type { PublicDoctor } from "@/src/lib/publicData";

export default function DoctorForm({
  doctor,
  onClose,
}: {
  doctor?: PublicDoctor;
  onClose: () => void;
}) {
  const [createDoctor, { isLoading: isCreating }] = useCreateDoctorMutation();
  const [updateDoctor, { isLoading: isUpdating }] = useUpdateDoctorMutation();
  const [deleteDoctor, { isLoading: isDeleting }] = useDeleteDoctorMutation();
  const [image, setImage] = useState(doctor?.image ?? "");
  const [error, setError] = useState("");
  const isBusy = isCreating || isUpdating || isDeleting;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!image) {
      setError("Choose a photo of the doctor.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const data: DoctorInput = {
      name: getText(form, "name"),
      role: getText(form, "role"),
      specialty: getText(form, "specialty"),
      experience: getText(form, "experience"),
      bio: getText(form, "bio"),
      education: getLines(form, "education"),
      registrationNumber: getText(form, "registrationNumber"),
      image,
    };
    setError("");
    try {
      if (doctor) await updateDoctor({ id: doctor._id, ...data }).unwrap();
      else await createDoctor(data).unwrap();
      toast.success(`${data.name} is saved`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The doctor was not saved. Please try again."));
    }
  };

  const remove = async () => {
    if (!doctor) return;
    setError("");
    try {
      await deleteDoctor(doctor._id).unwrap();
      toast.success(`${doctor.name} is deleted`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The doctor was not deleted. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <PictureField label="Photo" value={image} onChange={setImage} className="aspect-4/3" />
      <label className="field-label">
        Name
        <input name="name" required placeholder="Dr." defaultValue={doctor?.name} className="field" />
      </label>
      <label className="field-label">
        Role
        <input name="role" required placeholder="Lead dentist" defaultValue={doctor?.role} className="field" />
      </label>
      <label className="field-label">
        Specialty
        <input name="specialty" required defaultValue={doctor?.specialty} className="field" />
      </label>
      <label className="field-label">
        Experience
        <input name="experience" required placeholder="8 years" defaultValue={doctor?.experience} className="field" />
      </label>
      <label className="field-label">
        About
        <textarea name="bio" required rows={6} defaultValue={doctor?.bio} className="field" />
      </label>
      <label className="field-label">
        Education, one on each line
        <textarea name="education" required rows={3} defaultValue={doctor?.education?.join("\n")} className="field" />
      </label>
      <label className="field-label">
        Registration number, for prescriptions (optional)
        <input name="registrationNumber" maxLength={60} autoComplete="off" defaultValue={doctor?.registrationNumber} className="field" />
      </label>
      <FormError message={error} />
      <button type="submit" disabled={isBusy} className="site-button bg-accent text-white">
        {isCreating || isUpdating ? "Saving" : "Save doctor"}
      </button>
      {doctor && (
        <ConfirmButton
          label="Delete doctor"
          confirmLabel="Delete for good"
          disabled={isBusy}
          onConfirm={remove}
          className="text-button self-center text-wine"
        />
      )}
    </form>
  );
}
