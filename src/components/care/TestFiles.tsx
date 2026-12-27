"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmButton from "@/src/components/admin/ConfirmButton";
import Drawer from "@/src/components/admin/Drawer";
import FormError from "@/src/components/admin/FormError";
import CareIcon from "@/src/components/care/CareIcon";
import Switch from "@/src/components/care/Switch";
import {
  useAddTestFileMutation,
  useDeleteTestFileMutation,
  useShareTestFileMutation,
} from "@/src/redux/features/patients/patientsApi";
import { formatAppointmentDayShort } from "@/src/lib/appointmentDate";
import type { PatientRecord, TestFile, Visit } from "@/src/lib/careTypes";
import { formatLongDate, getFirstName } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";
import { prepareTestFile } from "@/src/lib/testFile";

/** X-rays and lab results in a patient's record. */
export default function TestFiles({ patient }: { patient: PatientRecord }) {
  const [isAdding, setIsAdding] = useState(false);
  const { files, visits } = patient;
  const firstName = getFirstName(patient.name);

  return (
    <section className="admin-panel p-[clamp(1.25rem,2.5vw,1.75rem)]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="admin-heading">Test results</h2>
        {visits.length > 0 && (
          <button type="button" onClick={() => setIsAdding(true)} className="site-button site-button-sm bg-pale">Add</button>
        )}
      </div>
      {files.length === 0 ? (
        <p className="mt-3 text-mute">X-rays and lab results appear here.</p>
      ) : (
        <ul className="mt-3">
          {files.map((file) => (
            <FileRow key={file._id} file={file} patientId={patient._id} firstName={firstName} />
          ))}
        </ul>
      )}
      {isAdding && (
        <Drawer title="Add a test result" onClose={() => setIsAdding(false)}>
          <AddForm patientId={patient._id} firstName={firstName} visits={visits} onClose={() => setIsAdding(false)} />
        </Drawer>
      )}
    </section>
  );
}

function FileRow({
  file: { _id: id, name, format, isShared, createdAt, url },
  patientId,
  firstName,
}: {
  file: TestFile;
  patientId: string;
  firstName: string;
}) {
  const [share, { isLoading: isSharing }] = useShareTestFileMutation();
  const [remove, { isLoading: isDeleting }] = useDeleteTestFileMutation();
  const isBusy = isSharing || isDeleting;

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error(getErrorMessage(error, "That did not work. Please try again."));
    }
  };

  return (
    <li className="border-t py-3">
      <a href={url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-lg">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-foam text-accent">
          <CareIcon name={format === "pdf" ? "file" : "scan"} />
        </span>
        <span className="min-w-0">
          <span className="block font-semibold underline decoration-line-strong underline-offset-4 wrap-break-word">{name}</span>
          <span className="block text-sm text-mute">{formatLongDate(createdAt)}</span>
        </span>
      </a>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
        <Switch
          isOn={isShared}
          label={`Show ${name} to ${firstName}`}
          disabled={isBusy}
          onClick={() =>
            run(
              () => share({ patientId, id, isShared: !isShared }).unwrap(),
              isShared ? `${firstName} no longer sees ${name}` : `${firstName} can see ${name}`,
            )
          }
        >
          {isShared ? `${firstName} can see it` : "Only staff"}
        </Switch>
        <ConfirmButton
          label="Delete"
          confirmLabel="Delete for good"
          disabled={isBusy}
          onConfirm={() => run(() => remove({ patientId, id }).unwrap(), `${name} is deleted`)}
          className="text-button text-wine"
        />
      </div>
    </li>
  );
}

function AddForm({
  patientId,
  firstName,
  visits,
  onClose,
}: {
  patientId: string;
  firstName: string;
  visits: Visit[];
  onClose: () => void;
}) {
  const [addFile, { isLoading }] = useAddTestFileMutation();
  // Usually the result of the last test a doctor asked for
  const [visitId, setVisitId] = useState(
    (visits.find(({ prescription }) => prescription?.tests.length) ?? visits[0])._id,
  );
  const [error, setError] = useState("");
  const [isPreparing, setIsPreparing] = useState(false);
  const visit = visits.find(({ _id }) => _id === visitId);
  const isBusy = isLoading || isPreparing;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const chosen = fields.get("file");
    if (!(chosen instanceof File) || !chosen.size) {
      setError("Choose a file first.");
      return;
    }
    setError("");
    setIsPreparing(true);
    try {
      const form = new FormData();
      form.append("name", getText(fields, "name"));
      form.append("appointmentId", visitId);
      form.append("isShared", String(fields.has("isShared")));
      form.append("file", await prepareTestFile(chosen));
      await addFile({ patientId, form }).unwrap();
      toast.success("The test result is saved");
      onClose();
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : getErrorMessage(failure, "The file was not saved. Please try again."),
      );
    }
    setIsPreparing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="field-label">
        File, a JPG, PNG or PDF
        <input type="file" name="file" accept="image/jpeg,image/png,application/pdf" className="field" />
      </label>
      <label className="field-label">
        Visit
        <select value={visitId} onChange={(event) => setVisitId(event.target.value)} className="field">
          {visits.map(({ _id, date, service }) => (
            <option key={_id} value={_id}>{formatAppointmentDayShort(date)}, {service || "Deleted treatment"}</option>
          ))}
        </select>
      </label>
      <label className="field-label">
        Name
        <input
          key={visitId}
          name="name"
          required
          maxLength={120}
          list="visit-tests"
          placeholder="Such as tooth X-ray"
          autoComplete="off"
          defaultValue={visit?.prescription?.tests.length === 1 ? visit.prescription.tests[0] : ""}
          className="field"
        />
      </label>
      <datalist id="visit-tests">
        {visit?.prescription?.tests.map((test) => <option key={test} value={test} />)}
      </datalist>
      <div>
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="isShared" className="admin-check" />
          Show it to {firstName}
        </label>
        <p className="text-sm text-mute">
          {visit?.prescription
            ? "It then appears behind the private link of this visit."
            : "This visit has no prescription yet, so there is no private link to show it behind."}
        </p>
      </div>
      <FormError message={error} />
      <button type="submit" disabled={isBusy} className="site-button bg-accent text-white">
        {isBusy ? "Saving" : "Save test result"}
      </button>
    </form>
  );
}
