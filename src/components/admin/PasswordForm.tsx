"use client";

import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import SettingsSection from "@/src/components/admin/SettingsSection";
import { useChangePasswordMutation } from "@/src/redux/features/auth/authApi";
import { getErrorMessage } from "@/src/lib/errorMessage";

export default function PasswordForm() {
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const newPassword = form.get("newPassword");
    if (newPassword !== form.get("again")) {
      setError("The two new passwords are not the same.");
      return;
    }
    setError("");
    try {
      await changePassword({
        currentPassword: form.get("currentPassword"),
        newPassword,
      }).unwrap();
      toast.success("Your password is changed");
      element.reset();
    } catch (failure) {
      setError(getErrorMessage(failure, "The password did not change. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <SettingsSection
        icon={LockKeyhole}
        title="Your password"
        text="Use at least 8 characters, with a letter and a number."
      >
        <label className="field-label">
          Current password
          <input name="currentPassword" type="password" required autoComplete="current-password" className="field" />
        </label>
        <label className="field-label">
          New password
          <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className="field" />
        </label>
        <label className="field-label">
          New password again
          <input name="again" type="password" required minLength={8} autoComplete="new-password" className="field" />
        </label>
        <FormError message={error} />
        <button type="submit" disabled={isLoading} className="site-button self-start bg-accent text-white">
          {isLoading ? "Saving" : "Change password"}
        </button>
      </SettingsSection>
    </form>
  );
}
