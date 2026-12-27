"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Chip, { type ChipTone } from "@/src/components/admin/Chip";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import WalkInForm from "@/src/components/admin/WalkInForm";
import AllergyChip from "@/src/components/care/AllergyChip";
import QueueTeeth from "@/src/components/site/QueueTeeth";
import {
  type QueuePatient,
  type QueueStatus,
  useCallNextMutation,
  useFinishPatientMutation,
  useGetQueueQuery,
  useSetDelayMutation,
  useSetPatientStateMutation,
} from "@/src/redux/features/queue/queueApi";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useAppSelector } from "@/src/redux/hooks";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getQueueTeeth } from "@/src/lib/queueTeeth";
import { copyTrackingLink } from "@/src/lib/trackingLink";
import { cn } from "@/src/lib/utils";

const STATUS: Record<QueueStatus, { label: string; tone: ChipTone }> = {
  waiting: { label: "Not here yet", tone: "plain" },
  checked_in: { label: "Waiting", tone: "open" },
  in_progress: { label: "With doctor", tone: "now" },
  done: { label: "Done", tone: "calm" },
  skipped: { label: "Skipped", tone: "bad" },
};

const DELAYS = [0, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240];
const TEETH = 14;
const TEETH_ON_PHONES = 8;

const getTime = ({ isWalkIn, timeSlot }: QueuePatient) =>
  isWalkIn ? "Walk in" : timeSlot;

export default function QueueBoard({ doctorId }: { doctorId: string }) {
  const isDoctor = useAppSelector(selectCurrentUser)?.role === "doctor";
  const [isAdding, setIsAdding] = useState(false);
  const { data: queue, isError, refetch } = useGetQueueQuery(doctorId, {
    pollingInterval: 10000,
    refetchOnMountOrArgChange: true,
  });
  const [callNext, { isLoading: isCalling }] = useCallNextMutation();
  const [finishPatient, { isLoading: isFinishing }] = useFinishPatientMutation();
  const [setPatientState, { isLoading: isChanging }] = useSetPatientStateMutation();
  const [setDelay, { isLoading: isDelaying }] = useSetDelayMutation();

  // After an error the last known queue stays, with a warning
  if (!queue || queue.doctor._id !== doctorId) {
    return <ListState isError={isError} onRetry={refetch} />;
  }

  const { patients, currentId } = queue;
  const isBusy = isCalling || isFinishing || isChanging;
  const current = patients.find(({ _id }) => _id === currentId);
  const next = patients.find(({ queueStatus }) => queueStatus === "checked_in");

  const run = async (action: { unwrap: () => Promise<unknown> }) => {
    try {
      await action.unwrap();
    } catch (error) {
      toast.error(getErrorMessage(error, "That did not work. Check your connection and try again."));
    }
  };
  const move = (patient: QueuePatient, state: "waiting" | "checked_in" | "skipped") =>
    run(setPatientState({ doctorId, appointmentId: patient._id, state }));

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="rounded-xl bg-rose px-5 py-4 text-wine">
          The connection is lost, so this queue may be out of date.
        </p>
      )}
      {!queue.isWorkingDay && (
        <p className="rounded-xl bg-amber px-5 py-4 text-brown">
          {queue.doctor.name} does not work today.
        </p>
      )}

      <section
        aria-label="With the doctor"
        className="flex flex-col gap-8 rounded-3xl bg-foam p-[clamp(1.25rem,3vw,2rem)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div aria-live="polite" className="flex min-w-0 flex-1 basis-80 items-center gap-6">
            <p
              data-testid="now-serving"
              className="text-[clamp(6rem,11vw,10rem)] leading-[0.8] font-semibold tracking-tighter text-accent tabular-nums"
            >
              {current?.serial ?? <span aria-label="Nobody">0</span>}
            </p>
            <div className="min-w-0">
              {current ? (
                <>
                  <p className="text-[15px]">With the doctor</p>
                  <p className="mt-1 text-2xl font-semibold tracking-tight">{current.patientInfo.name}</p>
                  <p className="mt-1">{current.service}</p>
                  <p className="mt-1 text-[15px] text-mute">
                    {current.patientInfo.isNewPatient && "First visit. "}
                    {current.patientInfo.notes}
                  </p>
                  {current.care && (
                    <div className="mt-3 flex flex-col items-start gap-4">
                      <AllergyChip {...current.care} />
                      <div className="flex flex-wrap gap-2">
                        {current.care.prescriptionId ? (
                          <Link href={`/admin-access/prescriptions/${current.care.prescriptionId}`} className="site-button bg-foreground text-white">Open prescription</Link>
                        ) : (
                          isDoctor && <Link href={`/admin-access/prescriptions/new/${current._id}`} className="site-button bg-foreground text-white">Write prescription</Link>
                        )}
                        <Link href={`/admin-access/patients/${current.care.patientId}`} className="site-button bg-white">Patient record</Link>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <p className="text-2xl font-semibold tracking-tight">Nobody is with the doctor</p>
                  <p className="mt-1 text-mute">
                    {next ? "Call the next number when the doctor is ready." : "Mark patients as arrived when they come in."}
                  </p>
                </>
              )}
            </div>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-100">
            <button
              type="button"
              disabled={isBusy || !next}
              onClick={() => run(callNext({ doctorId, currentId }))}
              className="site-button min-h-18 bg-accent text-xl text-white"
            >
              {next
                ? `Call number ${next.serial}, ${next.patientInfo.name.split(" ")[0]}`
                : "Nobody is waiting"}
            </button>
            {current && currentId && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => run(finishPatient({ doctorId, currentId, outcome: "done" }))}
                  className="site-button bg-white px-3"
                >
                  Finish
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => run(finishPatient({ doctorId, currentId, outcome: "skipped" }))}
                  className="site-button bg-white px-3"
                >
                  Did not come in
                </button>
              </div>
            )}
          </div>
        </div>
        {patients.length > 0 && (
          <QueueTeeth
            label={`The queue of ${queue.doctor.name}`}
            className="min-h-[calc(var(--tooth)*1.86)]"
            teeth={getQueueTeeth(queue, TEETH).map((tooth, index) => ({
              ...tooth,
              className: index >= TEETH_ON_PHONES ? "max-md:hidden" : undefined,
            }))}
          />
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex flex-wrap items-center gap-x-3 gap-y-2">
          Doctor is running late by
          <select
            value={queue.delayMinutes}
            disabled={isDelaying}
            onChange={(event) => run(setDelay({ doctorId, minutes: Number(event.target.value) }))}
            className="field w-auto"
          >
            {DELAYS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes === 0 ? "No delay" : `${minutes} minutes`}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="site-button site-button-sm bg-foreground text-white"
        >
          Add walk in patient
        </button>
      </div>

      {patients.length === 0 ? (
        <p className="admin-panel p-6 text-mute">No patients are booked for today.</p>
      ) : (
        <div className="admin-panel overflow-hidden">
          <table className="admin-table queue-table">
            <caption className="sr-only">Patients today</caption>
            <thead>
              <tr>
                <th scope="col" className="w-20">No.</th>
                <th scope="col">Patient</th>
                <th scope="col" className="w-32">Time</th>
                <th scope="col" className="w-36">Status</th>
                <th scope="col" className="w-80">Next step</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => {
                const { _id, serial, queueStatus, patientInfo, service, isWalkIn, care } = patient;
                return (
                  <tr key={_id}>
                    <td className="text-2xl font-semibold tabular-nums">{serial}</td>
                    <td className="min-w-0">
                      {care ? (
                        <Link
                          href={`/admin-access/patients/${care.patientId}`}
                          aria-label={`Open the record of ${patientInfo.name}`}
                          className="inline-flex min-h-6 items-center font-semibold underline decoration-line-strong underline-offset-4 hover:decoration-current"
                        >
                          {patientInfo.name}
                        </Link>
                      ) : (
                        <strong className="block font-semibold">{patientInfo.name}</strong>
                      )}
                      <span className="block text-sm text-mute">{service}, {patientInfo.phone}</span>
                      <span className="block text-sm text-mute lg:hidden">{getTime(patient)}</span>
                    </td>
                    <td>{getTime(patient)}</td>
                    <td><Chip tone={STATUS[queueStatus].tone}>{STATUS[queueStatus].label}</Chip></td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        {queueStatus === "waiting" && (
                          <StepButton disabled={isBusy} onClick={() => move(patient, "checked_in")} isMain>
                            Arrived
                          </StepButton>
                        )}
                        {["waiting", "checked_in"].includes(queueStatus) && (
                          <StepButton disabled={isBusy} onClick={() => move(patient, "skipped")}>
                            Skip
                          </StepButton>
                        )}
                        {queueStatus === "checked_in" && !isWalkIn && (
                          <StepButton disabled={isBusy} onClick={() => move(patient, "waiting")}>
                            Not here
                          </StepButton>
                        )}
                        {queueStatus === "skipped" && (
                          <StepButton disabled={isBusy} onClick={() => move(patient, "checked_in")}>
                            Back in queue
                          </StepButton>
                        )}
                        <button
                          type="button"
                          aria-label={`Copy the queue link for ${patientInfo.name}`}
                          onClick={() => copyTrackingLink(patient.trackingToken)}
                          className="text-button"
                        >
                          Copy link
                        </button>
                        {care?.prescriptionId ? (
                          <Link href={`/admin-access/prescriptions/${care.prescriptionId}`} aria-label={`Open the prescription of ${patientInfo.name}`} className="text-button">
                            Prescription
                          </Link>
                        ) : isDoctor && ["in_progress", "done"].includes(queueStatus) ? (
                          <Link href={`/admin-access/prescriptions/new/${_id}`} aria-label={`Write a prescription for ${patientInfo.name}`} className="text-button">
                            Write prescription
                          </Link>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {isAdding && (
        <Drawer title="Add walk in patient" onClose={() => setIsAdding(false)}>
          <WalkInForm doctorId={doctorId} onClose={() => setIsAdding(false)} />
        </Drawer>
      )}
    </div>
  );
}

function StepButton({
  isMain,
  ...props
}: { isMain?: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "site-button site-button-sm",
        isMain ? "bg-foreground text-white" : "bg-pale",
      )}
      {...props}
    />
  );
}
