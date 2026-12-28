"use client";

import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import FormError from "@/src/components/admin/FormError";
import PatientPrescription from "@/src/components/care/PatientPrescription";
import { useOpenPrescriptionMutation } from "@/src/redux/features/prescriptions/prescriptionsApi";
import type { getClinicInfo } from "@/src/lib/clinicSettings";
import { getErrorMessage } from "@/src/lib/errorMessage";

const DIGITS = 4;

/** The private link. It shows nothing until the phone digits are right. */
export default function PrescriptionPage({
  token,
  clinic,
}: {
  token: string;
  clinic: ReturnType<typeof getClinicInfo>;
}) {
  // Not cached, so a corrected copy shows the next time it is opened
  const [open, { data, isLoading }] = useOpenPrescriptionMutation();
  const [digits, setDigits] = useState("");
  const [error, setError] = useState("");

  if (data) return <PatientPrescription prescription={data} clinic={clinic} />;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (digits.length < DIGITS) {
      setError("Type all 4 digits.");
      return;
    }
    setError("");
    try {
      await open({ token, digits }).unwrap();
      window.scrollTo({ top: 0 });
    } catch (failure) {
      setError(getErrorMessage(failure, "It did not open. Check your internet connection and try again."));
      setDigits("");
    }
  };

  return (
    <div className="lagoon-light min-h-svh">
      <div className="mx-auto flex min-h-svh max-w-140 flex-col gap-8 px-5 py-7">
        <Link href="/" className="flex min-h-11 items-center self-start">
          <Image src="/smile-cue.svg" alt="Smile Cue" width={1252} height={256} className="h-auto w-36" />
        </Link>
        <form onSubmit={handleSubmit} noValidate className="paper rise my-auto flex flex-col gap-6">
          <div>
            <span className="mb-6 grid size-14 place-items-center rounded-full bg-foam text-accent">
              <LockKeyhole size={24} aria-hidden="true" />
            </span>
            <h1 className="text-4xl leading-[1.05] font-medium tracking-[-0.05em] sm:text-5xl text-balance">Your prescription is ready</h1>
            <p className="mt-3 text-mute">To keep it private, type the last 4 digits of the phone number you gave the clinic.</p>
          </div>
          <label className="field-label">
            Last 4 digits
            <input
              inputMode="numeric"
              autoComplete="off"
              placeholder="0000"
              value={digits}
              onChange={(event) => setDigits(event.target.value.replace(/\D/g, "").slice(0, DIGITS))}
              aria-invalid={!!error}
              className="field min-h-17 text-center text-[2rem] font-semibold tracking-[0.3em] tabular-nums"
            />
          </label>
          <FormError message={error} />
          <button type="submit" disabled={isLoading} className="site-button min-h-14 bg-accent text-white">
            {isLoading ? "Opening" : "Open my prescription"}
          </button>
        </form>
        <p className="text-center text-sm text-mute">
          Need help? Call the clinic on{" "}
          <a href={clinic.phoneHref} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">{clinic.phone}</a>
        </p>
      </div>
    </div>
  );
}
