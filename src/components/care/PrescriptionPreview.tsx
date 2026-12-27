import Image from "next/image";
import type { MedicalTest, Patient, PrescriptionDraft } from "@/src/lib/careTypes";
import {
  describeDoseAndDays,
  formatAge,
  formatMedicine,
  formatNextVisit,
  formatTeeth,
  getMissing,
} from "@/src/lib/doses";

/** The prescription as it grows, next to the form. */
export default function PrescriptionPreview({
  patient,
  draft,
  tests,
}: {
  patient: Patient;
  draft: PrescriptionDraft;
  tests: MedicalTest[];
}) {
  const about = [draft.problem, formatTeeth(draft.teeth).toLowerCase()].filter(Boolean).join(", ");
  return (
    <div data-testid="preview" className="flex flex-col gap-4 rounded-[14px] bg-white p-5.5 text-sm leading-relaxed wrap-break-word">
      <Image src="/smile-cue.svg" alt="Smile Cue" width={1252} height={256} className="h-auto w-30" />
      <p className="border-t pt-3.5">
        <strong className="font-semibold">{patient.name}</strong>
        {patient.dateOfBirth && `, ${formatAge(patient.dateOfBirth)}`}
        {about && <><br />{about}</>}
      </p>
      {draft.medicines.length > 0 && (
        <ol className="flex flex-col gap-3">
          {draft.medicines.map((item) => (
            <li key={item.medicineId}>
              <strong className="font-semibold">{formatMedicine(item)}</strong>
              <br />
              {getMissing(item) || `${describeDoseAndDays(item)}.`}
            </li>
          ))}
        </ol>
      )}
      {draft.testIds.length > 0 && (
        <Part title="Tests">
          {draft.testIds.map((id) => tests.find((test) => test._id === id)?.name).filter(Boolean).join(", ")}
        </Part>
      )}
      {draft.advice.trim() && <Part title="Advice"><span className="whitespace-pre-line">{draft.advice}</span></Part>}
      <Part title="Next visit">{formatNextVisit(draft.nextVisit)}</Part>
    </div>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <p>
      <strong className="font-semibold">{title}</strong>
      <br />
      {children}
    </p>
  );
}
