"use client";

import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import AdminModal from "@/src/components/admin/AdminModal";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { useGetAllDoctorsQuery } from "@/src/redux/features/doctors/doctorsApi";
import {
  type StaffMember,
  useCreateStaffMutation,
  useGetAllStaffQuery,
  useUpdateStaffMutation,
} from "@/src/redux/features/staff/staffApi";
import type { Doctor } from "@/src/lib/doctorSchedule";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { ROLE_LABELS } from "@/src/lib/staffAccess";

const labelClass = "block text-sm font-bold text-slate-700 mb-2";
const inputClass = "h-11 rounded-xl border-slate-200 bg-white";
const passwordHint = "At least 8 characters, with a letter and a number.";

function AddStaffForm({ onDone }: { onDone: () => void }) {
  const { data } = useGetAllDoctorsQuery(undefined);
  const doctors = data as Doctor[] | undefined;
  const [role, setRole] = useState<"receptionist" | "doctor">("receptionist");
  const [createStaff, { isLoading }] = useCreateStaffMutation();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    try {
      await createStaff({
        role,
        name: value("name"),
        email: value("email"),
        password: String(form.get("password")),
        ...(role === "doctor" && { doctorId: value("doctorId") }),
      }).unwrap();
      toast.success("Staff account created");
      onDone();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to create the account"));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      <div>
        <label htmlFor="role" className={labelClass}>
          Role
        </label>
        <select
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value as typeof role)}
          className={`${inputClass} w-full border px-3 text-sm`}
        >
          <option value="receptionist">Reception: all queues and bookings</option>
          <option value="doctor">Doctor: own queue and schedule</option>
        </select>
      </div>
      {role === "doctor" && (
        <div>
          <label htmlFor="doctorId" className={labelClass}>
            Doctor profile
          </label>
          <select
            id="doctorId"
            name="doctorId"
            required
            defaultValue=""
            className={`${inputClass} w-full border px-3 text-sm`}
          >
            <option value="" disabled>
              Choose a doctor
            </option>
            {doctors?.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                {doctor.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <Input id="name" name="name" required minLength={3} className={inputClass} />
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <Input id="email" name="email" type="email" required autoComplete="off" className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
        <p className="text-xs text-slate-500 mt-1">{passwordHint}</p>
      </div>
      <Button type="submit" disabled={isLoading} className="h-11 px-8 rounded-xl">
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        Create account
      </Button>
    </form>
  );
}

function ResetPasswordForm({
  member,
  onDone,
}: {
  member: StaffMember;
  onDone: () => void;
}) {
  const [updateStaff, { isLoading }] = useUpdateStaffMutation();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password"));
    try {
      await updateStaff({ id: member._id, password }).unwrap();
      toast.success("Password changed");
      onDone();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to change the password"));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      <div>
        <label htmlFor="newPassword" className={labelClass}>
          New password for {member.name}
        </label>
        <Input id="newPassword" name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
        <p className="text-xs text-slate-500 mt-1">{passwordHint}</p>
      </div>
      <Button type="submit" disabled={isLoading} className="h-11 px-8 rounded-xl">
        Change password
      </Button>
    </form>
  );
}

export default function StaffPage() {
  const { data: staff, isLoading, isError } = useGetAllStaffQuery();
  const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation();
  const [isAdding, setIsAdding] = useState(false);
  const [resetting, setResetting] = useState<StaffMember | null>(null);

  const toggleActive = async (member: StaffMember) => {
    if (
      member.isActive &&
      !confirm(`Switch off ${member.name}'s account? They lose access at once.`)
    ) {
      return;
    }
    try {
      await updateStaff({ id: member._id, isActive: !member.isActive }).unwrap();
      toast.success(member.isActive ? "Account switched off" : "Account switched on");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update the account"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Staff</h1>
          <p className="text-slate-500 text-sm mt-1">
            Logins for doctors and reception.
          </p>
        </div>
        <Button className="h-11 rounded-xl gap-2" onClick={() => setIsAdding(true)}>
          <UserPlus className="w-4 h-4" /> Add staff
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Account</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staff?.map((member) => (
              <tr key={member._id}>
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-800">{member.name}</p>
                  <p className="text-xs text-slate-500">{member.email}</p>
                </td>
                <td className="px-5 py-4 text-slate-600">
                  {ROLE_LABELS[member.role]}
                  {member.doctor && (
                    <p className="text-xs text-slate-500">{member.doctor.name}</p>
                  )}
                </td>
                <td className="px-5 py-4 text-slate-600">
                  {member.isActive ? "On" : "Off"}
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setResetting(member)}>
                      Reset password
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-lg" disabled={isUpdating} onClick={() => toggleActive(member)}>
                      {member.isActive ? "Switch off" : "Switch on"}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {!staff?.length && (
              <tr>
                <td colSpan={4} className="px-5 py-12 text-center text-slate-500">
                  {isLoading
                    ? "Loading..."
                    : isError
                      ? "Staff accounts could not be loaded. Please refresh the page."
                      : "No staff accounts yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AdminModal isOpen={isAdding} onClose={() => setIsAdding(false)} title="Add staff">
        <AddStaffForm onDone={() => setIsAdding(false)} />
      </AdminModal>
      <AdminModal isOpen={!!resetting} onClose={() => setResetting(null)} title="Reset password">
        {resetting && (
          <ResetPasswordForm member={resetting} onDone={() => setResetting(null)} />
        )}
      </AdminModal>
    </div>
  );
}
