"use client";

import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import CareIcon from "@/src/components/care/CareIcon";
import { usePrescriptionPdf } from "@/src/hooks/usePrescriptionPdf";
import {
  useEmailPrescriptionMutation,
  useUnlockPrescriptionMutation,
} from "@/src/redux/features/prescriptions/prescriptionsApi";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import type { Prescription } from "@/src/lib/careTypes";
import { getClinicInfo } from "@/src/lib/clinicSettings";
import { getFirstName } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";

const wayClass = "site-button flex-auto bg-pale";

/** The private link, the PDF, the printed page and the email. */
export default function GivePrescription({
  prescription,
  share,
}: {
  prescription: Prescription;
  share: NonNullable<Prescription["share"]>;
}) {
  const { data: settings } = useGetSettingsQuery();
  const { download, isPreparing } = usePrescriptionPdf();
  const [isEmailing, setIsEmailing] = useState(false);
  const firstName = getFirstName(prescription.patient.name);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share.url);
      toast.success("Private link copied");
    } catch {
      toast("Select the link and copy it by hand.");
    }
  };

  return (
    <section className="admin-panel flex flex-col gap-4 p-6">
      <h2 className="admin-heading">Give it to {firstName}</h2>
      {share.lockedUntil && <Locked id={prescription._id} />}
      <div>
        <label className="field-label">
          Private link
          <input readOnly value={share.url} onFocus={(event) => event.target.select()} className="field text-ellipsis" />
        </label>
        <button type="button" onClick={copy} className="site-button mt-2 w-full bg-foreground text-white">Copy link</button>
        <p className="mt-2.5 text-sm text-mute">
          {firstName} types the last 4 digits of {share.phone} to open it.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isPreparing}
          onClick={() =>
            download({
              prescription,
              clinic: getClinicInfo(settings),
              shareUrl: share.url,
              isCorrected: !!prescription.corrects,
            })
          }
          className={wayClass}
        >
          <CareIcon name="down" />
          PDF
        </button>
        <button type="button" onClick={() => window.print()} className={wayClass}>
          <CareIcon name="print" />
          Print
        </button>
        <button type="button" aria-expanded={isEmailing} onClick={() => setIsEmailing(!isEmailing)} className={wayClass}>
          <CareIcon name="mail" />
          Email
        </button>
      </div>
      {isEmailing && <EmailForm id={prescription._id} email={share.email} onSent={() => setIsEmailing(false)} />}
    </section>
  );
}

function EmailForm({ id, email, onSent }: { id: string; email: string; onSent: () => void }) {
  const [send, { isLoading }] = useEmailPrescriptionMutation();
  const [address, setAddress] = useState(email);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      await send({ id, email: address.trim() }).unwrap();
      toast.success(`Sent to ${address.trim()}`);
      onSent();
    } catch (failure) {
      setError(getErrorMessage(failure, "The email was not sent. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border-t pt-4">
      <div>
        <label className="field-label">
          Email address
          <input type="email" required autoFocus value={address} onChange={(event) => setAddress(event.target.value)} className="field" />
        </label>
        <p className="mt-2 text-sm text-mute">The email holds the private link and no health details.</p>
      </div>
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Sending" : "Send email"}
      </button>
    </form>
  );
}

function Locked({ id }: { id: string }) {
  const [unlock, { isLoading }] = useUnlockPrescriptionMutation();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber p-4 text-brown">
      <p className="flex-1 basis-48 font-medium">The link is locked after too many wrong tries.</p>
      <button
        type="button"
        disabled={isLoading}
        onClick={async () => {
          try {
            await unlock(id).unwrap();
            toast.success("The link works again");
          } catch (error) {
            toast.error(getErrorMessage(error, "The link was not unlocked. Please try again."));
          }
        }}
        className="site-button site-button-sm bg-brown text-white"
      >
        Unlock
      </button>
    </div>
  );
}
