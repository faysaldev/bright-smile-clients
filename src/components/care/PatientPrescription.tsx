"use client";

import Image from "next/image";
import Link from "next/link";
import CareIcon from "@/src/components/care/CareIcon";
import PrescriptionPaper from "@/src/components/care/PrescriptionPaper";
import { usePrescriptionPdf } from "@/src/hooks/usePrescriptionPdf";
import { setDoctor } from "@/src/redux/features/booking/bookingSlice";
import { useAppDispatch } from "@/src/redux/hooks";
import type { OpenedPrescription } from "@/src/lib/careTypes";
import type { getClinicInfo } from "@/src/lib/clinicSettings";
import {
  capitalize,
  formatLongDate,
  formatMedicine,
  formatShortDate,
  formatTeeth,
  getFirstName,
  getFormKind,
  getLastDay,
  getReturnDay,
  TIMES,
} from "@/src/lib/doses";
import { cn } from "@/src/lib/utils";

const ICONS = ["sun", "noon", "moon"] as const;
const MAX_BARS = 14;

type Medicines = OpenedPrescription["medicines"];

const describeFood = (food: Medicines[number]["food"]) =>
  food === "Any time" ? "with or without food" : food.toLowerCase();

/** The prescription in the order of the patient's day. */
export default function PatientPrescription({
  prescription,
  clinic,
}: {
  prescription: OpenedPrescription;
  clinic: ReturnType<typeof getClinicInfo>;
}) {
  const dispatch = useAppDispatch();
  const { download, isPreparing } = usePrescriptionPdf();
  const { patient, doctor, doctorId, medicines, tests, files, advice, nextVisit, signedAt, teeth, isCorrected } = prescription;
  const foods = new Set(medicines.map(({ food }) => food));
  const returnDay = getReturnDay(signedAt, nextVisit);
  const paper = {
    prescription,
    isCorrected,
    shareUrl: `${window.location.origin}${window.location.pathname}`,
  };

  return (
    <>
      <div className="min-h-svh bg-pale pb-8 print:hidden">
        <header className="rounded-b-3xl bg-foreground text-white">
          <div className="mx-auto max-w-240 px-5 pt-6 pb-7">
            <Image src="/smile-cue-reverse.svg" alt="Smile Cue" width={1252} height={256} className="h-auto w-36" />
            <h1 className="mt-7 text-[2.125rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance wrap-break-word sm:text-5xl">
              {medicines.length ? "What to take" : "Your prescription"}, {getFirstName(patient.name)}
            </h1>
            <p className="mt-2.5 text-mist">
              {doctor.name}, {formatLongDate(signedAt)}
              {isCorrected && ". This is a corrected copy."}
            </p>
            <div className="mt-5 flex max-w-100 gap-2">
              <button
                type="button"
                disabled={isPreparing}
                onClick={() => download({ ...paper, clinic })}
                className="site-button flex-1 bg-seafoam text-foreground"
              >
                <CareIcon name="down" />
                {isPreparing ? "Preparing" : "Download"}
              </button>
              <button type="button" onClick={() => window.print()} className="site-button flex-1 bg-white/14 text-white">
                <CareIcon name="print" />
                Print
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto flex max-w-240 flex-col gap-7 px-5 pt-6">
          {medicines.length > 0 && (
            <>
              <section>
                <h2 className="admin-heading">
                  Every day{foods.size === 1 && `, ${describeFood(medicines[0].food)}`}
                </h2>
                <ol className="mt-3 grid items-start gap-2.5 md:grid-cols-3">
                  {TIMES.map((time, index) => {
                    const items = medicines.filter(({ times }) => times[index]);
                    if (!items.length) return null;
                    return (
                      <li key={time} className="admin-panel p-4.5">
                        <h3 className="flex items-center gap-2.5 text-lg font-medium tracking-tight">
                          <span className="flex size-9 items-center justify-center rounded-full bg-foam text-accent">
                            <CareIcon name={ICONS[index]} />
                          </span>
                          {time}
                        </h3>
                        <ul className="mt-3">
                          {items.map((item) => (
                            <li key={item.medicineId} className="border-t py-2.5 last:pb-0">
                              <p className="font-semibold wrap-break-word">{formatMedicine(item)}</p>
                              {item.generic && <p className="text-sm text-mute">{item.generic}</p>}
                              <p className="text-sm text-mute">
                                {getFormKind(item.form) === "Mouthwash" ? `Rinse with ${item.amount}, do not swallow` : capitalize(item.amount)}
                                {foods.size > 1 && `, ${describeFood(item.food)}`}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </li>
                    );
                  })}
                </ol>
              </section>
              <WhenToStop medicines={medicines} signedAt={signedAt} />
            </>
          )}

          <div className="grid items-start gap-4 md:grid-cols-2">
            {tests.length > 0 && (
              <section className="admin-panel p-5">
                <h2 className="admin-heading">{tests.length === 1 ? "Test to do" : "Tests to do"}</h2>
                <ul className="mt-2 flex flex-col gap-3">
                  {tests.map(({ testId, name, place, preparation }) => (
                    <li key={testId}>
                      <p>
                        <strong className="font-semibold">{name}</strong>
                        {/\btooth\b/i.test(name) && teeth.length > 0 && `, ${formatTeeth(teeth).toLowerCase()}`}
                      </p>
                      {place && (
                        <p className="text-sm text-mute">
                          {place}.{preparation && ` ${preparation}.`}
                          {place === "Outside lab" && " Show them this page."}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {files.length > 0 && (
              <section className="admin-panel p-5">
                <h2 className="admin-heading">Your test results</h2>
                <ul className="mt-2">
                  {files.map(({ _id, name, format, url }) => (
                    <li key={_id} className="border-t first:border-0">
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-12 items-center gap-3 py-2 font-semibold text-accent underline underline-offset-4"
                      >
                        <CareIcon name={format === "pdf" ? "file" : "scan"} />
                        <span className="min-w-0 wrap-break-word">{name}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {advice && (
              <section className="admin-panel p-5">
                <h2 className="admin-heading">Advice from your dentist</h2>
                <p className="mt-2 whitespace-pre-line wrap-break-word">{advice}</p>
              </section>
            )}
            <section className="flex flex-col gap-3.5 rounded-[18px] bg-foam p-5">
              <div>
                <h2 className="admin-heading">{returnDay ? `Come back in ${nextVisit}` : "Come back if you need to"}</h2>
                <p className="mt-1">
                  {returnDay ? `Around ${returnDay.toLocaleDateString("en-US", { month: "long", day: "numeric" })}, with ` : "With "}
                  {doctor.name}
                </p>
              </div>
              <Link href="/booking" onClick={() => dispatch(setDoctor(doctorId))} className="site-button bg-foreground text-white">
                Book this visit
              </Link>
            </section>
          </div>

          <p className="text-sm text-mute">
            {medicines.length > 0 &&
              "Rash, swelling or trouble breathing? Stop the medicine and get emergency help. "}
            For {medicines.length > 0 && "other "}questions call{" "}
            <a href={clinic.phoneHref} className="font-semibold whitespace-nowrap text-accent underline underline-offset-4">{clinic.phone}</a>
          </p>
        </div>
      </div>
      <div className="hidden print:block">
        <PrescriptionPaper {...paper} />
      </div>
    </>
  );
}

function WhenToStop({ medicines, signedAt }: { medicines: Medicines; signedAt: string }) {
  const longest = Math.max(...medicines.map(({ days }) => days));
  const bars = Math.min(longest, MAX_BARS);
  return (
    <section>
      <h2 className="admin-heading">When to stop</h2>
      <p className="mt-1 text-sm text-mute">If you start on {formatLongDate(signedAt)}</p>
      <ul className="mt-3 grid gap-x-8 gap-y-3.5 md:grid-cols-2">
        {[...medicines].sort((a, b) => a.days - b.days).map(({ days, ...item }) => (
          <li key={item.medicineId}>
            <p className="flex justify-between gap-3 text-[15px]">
              <span className="min-w-0 wrap-break-word">{formatMedicine(item)}</span>
              <strong className="shrink-0 font-semibold">After {formatShortDate(getLastDay(signedAt, days))}</strong>
            </p>
            <div aria-hidden="true" className="mt-2 flex gap-1">
              {Array.from({ length: bars }, (_, bar) => (
                <span
                  key={bar}
                  className={cn("h-3 flex-1 rounded-b-md", bar < Math.max(1, Math.round((days / longest) * bars)) ? "bg-lagoon" : "bg-[#c3ddd7]")}
                />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
