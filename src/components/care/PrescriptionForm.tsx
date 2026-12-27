"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Drawer from "@/src/components/admin/Drawer";
import FormError from "@/src/components/admin/FormError";
import PageHeader from "@/src/components/admin/PageHeader";
import AllergyChip from "@/src/components/care/AllergyChip";
import AllergyQuestion from "@/src/components/care/AllergyQuestion";
import CareIcon from "@/src/components/care/CareIcon";
import Choice, { CheckMark } from "@/src/components/care/Choice";
import MedicineList, { getOpenAllergy } from "@/src/components/care/MedicineList";
import MedicineSearch from "@/src/components/care/MedicineSearch";
import PrescriptionPreview from "@/src/components/care/PrescriptionPreview";
import SaveSetForm from "@/src/components/care/SaveSetForm";
import TestPicker from "@/src/components/care/TestPicker";
import ToothChart from "@/src/components/care/ToothChart";
import {
  removeDraft,
  saveDraft,
  selectDraft,
} from "@/src/redux/features/prescriptions/draftsSlice";
import type { PrescriptionInput } from "@/src/redux/features/prescriptions/prescriptionsApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import {
  type Dose,
  type DoseSet,
  type MedicalTest,
  type Medicine,
  NEXT_VISITS,
  type Patient,
  type PrescriptionDraft,
} from "@/src/lib/careTypes";
import { formatTeeth, getFirstName, getMissing, startDose, toDose } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";

export const EMPTY_DRAFT: PrescriptionDraft = {
  teeth: [],
  problem: "",
  medicines: [],
  testIds: [],
  advice: "",
  nextVisit: "1 week",
  reason: "",
};

export interface CareLists {
  medicines: Medicine[];
  tests: MedicalTest[];
  sets: DoseSet[];
  usual: Dose[];
}

/** Adds a saved set, but never what the patient is allergic to. */
export const addSet = (draft: PrescriptionDraft, set: DoseSet, medicines: Medicine[]) => {
  const added = [...draft.medicines];
  const leftOut: string[] = [];
  for (const dose of set.medicines) {
    const medicine = medicines.find(({ _id }) => _id === dose.medicineId);
    if (added.some(({ medicineId }) => medicineId === dose.medicineId)) continue;
    if (!medicine) leftOut.push("A medicine that is no longer in the clinic list");
    else if (medicine.allergy) leftOut.push(`${medicine.name}, because of an allergy to ${medicine.allergy.toLowerCase()}`);
    else added.push(startDose(medicine, dose));
  }
  return { draft: { ...draft, medicines: added }, leftOut };
};

export default function PrescriptionForm({
  draftKey,
  title,
  subtitle,
  patient,
  initial,
  lists: { medicines, tests, sets, usual },
  isCorrection,
  onSign,
}: {
  /** One for each visit, so a half written prescription is still there later */
  draftKey: string;
  title: string;
  subtitle: string;
  patient: Patient;
  initial: PrescriptionDraft;
  lists: CareLists;
  isCorrection?: boolean;
  /** Signs it and opens the result */
  onSign: (input: PrescriptionInput, reason: string) => Promise<void>;
}) {
  const dispatch = useAppDispatch();
  const saved = useAppSelector(selectDraft(draftKey));
  const draft = saved ?? initial;
  const [openId, setOpenId] = useState<string | null>(null);
  const [asking, setAsking] = useState<Medicine | null>(null);
  const [isSavingSet, setIsSavingSet] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [error, setError] = useState("");
  const signed = useRef(false);
  const firstName = getFirstName(patient.name);
  const hasChanges = !!saved;

  const change = (changes: Partial<PrescriptionDraft>) => {
    setError("");
    dispatch(saveDraft({ key: draftKey, draft: { ...draft, ...changes } }));
  };

  // Closing the browser tab would lose an unsigned prescription
  useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!signed.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  const add = (medicine: Medicine, acceptedAllergy?: string) => {
    const dose = startDose(medicine, usual.find(({ medicineId }) => medicineId === medicine._id));
    change({ medicines: [...draft.medicines, { ...dose, acceptedAllergy }] });
    setAsking(null);
    setOpenId(medicine._id);
  };

  const pick = (medicine: Medicine) => {
    setAsking(null);
    if (draft.medicines.some(({ medicineId }) => medicineId === medicine._id)) setOpenId(medicine._id);
    else if (medicine.allergy) setAsking(medicine);
    else add(medicine);
  };

  const hasSet = (set: DoseSet) =>
    set.medicines.every((dose) => draft.medicines.some(({ medicineId }) => medicineId === dose.medicineId));

  const toggleSet = (set: DoseSet) => {
    setOpenId(null);
    if (hasSet(set)) {
      change({
        medicines: draft.medicines.filter(
          ({ medicineId }) => !set.medicines.some((dose) => dose.medicineId === medicineId),
        ),
      });
      return;
    }
    const { draft: next, leftOut } = addSet(draft, set, medicines);
    change(next);
    if (leftOut.length) toast.warning(`Left out: ${leftOut.join(". ")}.`, { duration: 10000 });
  };

  /** What to fix before signing, or empty. */
  const getProblem = () => {
    if (isCorrection && draft.reason.trim().length < 3) return "Write what you are correcting.";
    if (!draft.problem.trim()) return "Write what the problem is, in step 1.";
    if (!patient.allergiesChecked) return `Ask ${firstName} about allergies, in step 2.`;
    for (const item of draft.medicines) {
      const missing = getMissing(item);
      if (missing) {
        setOpenId(item.medicineId);
        return `${item.name}: ${missing.toLowerCase()}.`;
      }
      const allergy = getOpenAllergy(item, medicines);
      if (allergy) return `${firstName} is allergic to ${allergy.toLowerCase()}. Check ${item.name} in step 2.`;
    }
    if (!draft.medicines.length && !draft.testIds.length && !draft.advice.trim()) {
      return "Add a medicine, a test or some advice first.";
    }
    return "";
  };

  const sign = async () => {
    const problem = getProblem();
    setError(problem);
    if (problem) return;
    setIsSigning(true);
    try {
      signed.current = true;
      await onSign(
        {
          teeth: draft.teeth,
          problem: draft.problem.trim(),
          medicines: draft.medicines.map((item) => ({
            ...toDose(item),
            ...(item.acceptedAllergy && { acceptedAllergy: item.acceptedAllergy }),
          })),
          testIds: draft.testIds,
          advice: draft.advice.trim(),
          nextVisit: draft.nextVisit,
        },
        draft.reason.trim(),
      );
      dispatch(removeDraft(draftKey));
    } catch (failure) {
      signed.current = false;
      setError(getErrorMessage(failure, "It was not signed. Check your connection and try again."));
      setIsSigning(false);
    }
  };

  return (
    <>
      <PageHeader title={title} subtitle={subtitle}>
        <AllergyChip {...patient} />
        <Link href={`/admin-access/patients/${patient._id}`} className="site-button site-button-sm bg-white">
          Patient record
        </Link>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {isCorrection && (
            <section className="admin-panel p-[clamp(1rem,2.5vw,1.75rem)]">
              <label className="field-label text-[15px] font-medium">
                What are you correcting?
                <input
                  value={draft.reason}
                  maxLength={200}
                  autoComplete="off"
                  placeholder="Such as the wrong number of days"
                  onChange={(event) => change({ reason: event.target.value })}
                  className="field"
                />
              </label>
            </section>
          )}
          <Step number={1} title="Tap the tooth" status={formatTeeth(draft.teeth) || "No tooth chosen"}>
            <ToothChart value={draft.teeth} onChange={(teeth) => change({ teeth })} />
            <label className="flex flex-col gap-2.5 text-[15px] font-medium">
              What is the problem?
              <input
                value={draft.problem}
                maxLength={200}
                autoComplete="off"
                placeholder="Such as tooth infection"
                onChange={(event) => change({ problem: event.target.value })}
                className="field min-h-13.5 rounded-full px-5 text-[17px]"
              />
            </label>
          </Step>

          <Step
            number={2}
            title="Add the medicines"
            status={`${draft.medicines.length || "No"} ${draft.medicines.length === 1 ? "medicine" : "medicines"}`}
          >
            {!patient.allergiesChecked && <AllergyQuestion patient={patient} onAnswered={() => setError("")} />}
            {medicines.length === 0 ? (
              <p className="rounded-[18px] bg-pale px-5 py-8 text-center">
                The clinic list is empty. Ask the super admin to import the medicines.
              </p>
            ) : (
              <MedicineSearch
                medicines={medicines}
                usual={usual}
                chosen={draft.medicines.map(({ medicineId }) => medicineId)}
                patientName={firstName}
                onPick={pick}
              />
            )}
            {asking && (
              <div role="alert" className="flex flex-wrap items-start gap-4 rounded-[20px] bg-rose p-5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-wine text-white">
                  <CareIcon name="warn" size={24} />
                </span>
                <div className="flex-1 basis-70">
                  <h3 className="text-[22px] leading-7 font-[450] tracking-tight text-wine">
                    {firstName} is allergic to {asking.allergy?.toLowerCase()}
                  </h3>
                  <p className="mt-1">
                    {asking.name} is in the group {asking.group.toLowerCase()}, so it has not been added.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" autoFocus onClick={() => setAsking(null)} className="site-button bg-wine text-white">
                      Choose another
                    </button>
                    <button type="button" onClick={() => add(asking, asking.allergy ?? undefined)} className="site-button border-[1.5px] border-wine text-wine">
                      Add it anyway
                    </button>
                  </div>
                </div>
              </div>
            )}
            {sets.length > 0 && (
              <div>
                <p className="mb-2.5 text-[15px] font-medium">Or start from your saved sets</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {sets.map((set) => (
                    <button
                      key={set._id}
                      type="button"
                      aria-pressed={hasSet(set)}
                      onClick={() => toggleSet(set)}
                      className="flex min-h-19 items-center justify-between gap-2.5 rounded-2xl bg-pale px-4 py-3.5 text-left transition-colors duration-300 hover:bg-foam aria-pressed:bg-seafoam"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium tracking-tight wrap-break-word">{set.name}</span>
                        <span className="block text-sm">
                          {set.medicines.length} {set.medicines.length === 1 ? "medicine" : "medicines"}
                        </span>
                      </span>
                      <CheckMark isOn={hasSet(set)} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {draft.medicines.length > 0 && (
              <MedicineList
                items={draft.medicines}
                medicines={medicines}
                openId={openId}
                onOpen={setOpenId}
                onChange={(items) => change({ medicines: items })}
              />
            )}
          </Step>

          <Step number={3} title="Choose the tests" status={draft.testIds.length ? `${draft.testIds.length} chosen` : "None chosen"}>
            <TestPicker tests={tests} value={draft.testIds} teeth={draft.teeth} onChange={(testIds) => change({ testIds })} />
          </Step>

          <Step number={4} title="Advice and next visit">
            <label className="flex flex-col gap-2.5 text-[15px] font-medium">
              What should {firstName} do at home?
              <textarea
                rows={3}
                value={draft.advice}
                maxLength={1000}
                placeholder="Such as rinse with warm salt water"
                onChange={(event) => change({ advice: event.target.value })}
                className="field rounded-[18px] px-5 py-4 text-[17px]"
              />
            </label>
            <div>
              <p className="mb-2.5 text-[15px] font-medium">Come back in</p>
              <Choice label="Come back in" options={NEXT_VISITS} value={draft.nextVisit} onChange={(nextVisit) => change({ nextVisit })} />
            </div>
          </Step>
        </div>

        <aside
          aria-label="Preview"
          className="flex flex-col gap-2.5 rounded-[22px] bg-seafoam p-3 xl:sticky xl:top-5 xl:max-h-[calc(100dvh-2.5rem)]"
        >
          <h2 className="admin-heading px-2.5 pt-2.5 pb-1.5">What {firstName} gets</h2>
          <div className="min-h-0 overflow-y-auto rounded-[14px]">
            <PrescriptionPreview patient={patient} draft={draft} tests={tests} />
          </div>
          <FormError message={error} />
          <button type="button" disabled={isSigning} onClick={sign} className="site-button min-h-14 bg-foreground text-white">
            {isSigning ? "Signing" : isCorrection ? "Sign the corrected copy" : "Sign and finish"}
            <CareIcon name="arrow" size={18} />
          </button>
          {draft.medicines.length > 0 && (
            <button type="button" onClick={() => setIsSavingSet(true)} className="site-button">
              Save medicines as a set
            </button>
          )}
        </aside>
      </div>
      {isSavingSet && (
        <Drawer title="Save as a set" onClose={() => setIsSavingSet(false)}>
          <SaveSetForm items={draft.medicines} medicines={medicines} usual={usual} onClose={() => setIsSavingSet(false)} />
        </Drawer>
      )}
    </>
  );
}

function Step({
  number,
  title,
  status,
  children,
}: {
  number: number;
  title: string;
  status?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title} className="admin-panel flex flex-col gap-5 p-[clamp(1rem,2.5vw,1.75rem)]">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-sm text-mute">Step {number}</p>
          <h2 className="mt-0.5 text-[28px] leading-tight font-[450] tracking-[-0.035em]">{title}</h2>
        </div>
        {status && <p role="status" className="rounded-full bg-foam px-4 py-2 text-[15px] font-medium">{status}</p>}
      </div>
      {children}
    </section>
  );
}
