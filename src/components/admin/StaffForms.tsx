"use client";

import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import { useGetAllDoctorsQuery } from "@/src/redux/features/doctors/doctorsApi";
import {
  type StaffMember,
  useCreateStaffMutation,
  useUpdateStaffMutation,
} from "@/src/redux/features/staff/staffApi";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";

function PasswordInput() {
  return (
    <div>
      <label className="field-label">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          aria-describedby="password-rule"
          className="field"
        />
      </label>
      <p id="password-rule" className="mt-2 text-sm text-mute">
        Use at least 8 characters, with a letter and a number.
      </p>
    </div>
  );
}

export function AddStaffForm({ onClose }: { onClose: () => void }) {
  const { data: doctors } = useGetAllDoctorsQuery();
  const [createStaff, { isLoading }] = useCreateStaffMutation();
  const [role, setRole] = useState<StaffMember["role"]>("receptionist");
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = getText(form, "name");
    setError("");
    try {
      await createStaff({
        role,
        name,
        email: getText(form, "email"),
        password: String(form.get("password")),
        ...(role === "doctor" && { doctorId: getText(form, "doctorId") }),
      }).unwrap();
      toast.success(`${name} can log in now`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The account was not made. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="field-label">
        Role
        <select
          value={role}
          onChange={(event) => setRole(event.target.value as StaffMember["role"])}
          className="field"
        >
          <option value="receptionist">Reception, all queues and bookings</option>
          <option value="doctor">Doctor, own queue and schedule</option>
        </select>
      </label>
      {role === "doctor" && (
        <label className="field-label">
          Which doctor
          <select name="doctorId" required defaultValue="" className="field">
            <option value="" disabled>Choose a doctor</option>
            {doctors?.map(({ _id, name }) => (
              <option key={_id} value={_id}>{name}</option>
            ))}
          </select>
        </label>
      )}
      <label className="field-label">
        Name
        <input name="name" required minLength={3} autoComplete="off" className="field" />
      </label>
      <label className="field-label">
        Email
        <input name="email" type="email" required autoComplete="off" className="field" />
      </label>
      <PasswordInput />
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Saving" : "Add staff"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({
  member,
  onClose,
}: {
  member: StaffMember;
  onClose: () => void;
}) {
  const [updateStaff, { isLoading }] = useUpdateStaffMutation();
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    setError("");
    try {
      await updateStaff({ id: member._id, password }).unwrap();
      toast.success(`${member.name} has a new password`);
      onClose();
    } catch (failure) {
      setError(getErrorMessage(failure, "The password did not change. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <p>Choose a new password for {member.name}, then tell them what it is.</p>
      <PasswordInput />
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Saving" : "Save password"}
      </button>
    </form>
  );
}
