"use client";

import ClinicSettingsForm from "@/src/components/admin/ClinicSettingsForm";
import PageHeader from "@/src/components/admin/PageHeader";
import PasswordForm from "@/src/components/admin/PasswordForm";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useAppSelector } from "@/src/redux/hooks";

export default function SettingsPage() {
  const user = useAppSelector(selectCurrentUser);

  return (
    <>
      <PageHeader title="Settings" subtitle={user ? `Logged in as ${user.email}` : undefined} />
      <div className="flex flex-col gap-5">
        {user?.role === "admin" && <ClinicSettingsForm />}
        <PasswordForm />
      </div>
    </>
  );
}
