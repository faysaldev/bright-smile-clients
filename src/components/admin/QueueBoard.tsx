"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  Megaphone,
  RotateCcw,
  UserPlus,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import AdminModal from "@/src/components/admin/AdminModal";
import WalkInForm from "@/src/components/admin/WalkInForm";
import { Button } from "@/src/components/ui/button";
import {
  type QueuePatient,
  type QueueStatus,
  useCallNextMutation,
  useFinishPatientMutation,
  useGetQueueQuery,
  useSetDelayMutation,
  useSetPatientStateMutation,
} from "@/src/redux/features/queue/queueApi";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { copyTrackingLink } from "@/src/lib/trackingLink";
import { cn } from "@/src/lib/utils";

const STATUS: Record<QueueStatus, { label: string; className: string }> = {
  waiting: { label: "Not here yet", className: "bg-slate-100 text-slate-600" },
  checked_in: { label: "Waiting", className: "bg-amber-50 text-amber-700" },
  in_progress: { label: "With doctor", className: "bg-blue-50 text-blue-700" },
  done: { label: "Done", className: "bg-emerald-50 text-emerald-700" },
  skipped: { label: "Skipped", className: "bg-red-50 text-red-700" },
};

const DELAYS = [0, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240];

export default function QueueBoard({ doctorId }: { doctorId: string }) {
  const [isAddingWalkIn, setIsAddingWalkIn] = useState(false);
  const { data: queue, isError } = useGetQueueQuery(doctorId, {
    pollingInterval: 10000,
    refetchOnMountOrArgChange: true,
  });
  const [callNext, { isLoading: isCalling }] = useCallNextMutation();
  const [finishPatient, { isLoading: isFinishing }] = useFinishPatientMutation();
  const [setPatientState, { isLoading: isChanging }] =
    useSetPatientStateMutation();
  const [setDelay, { isLoading: isDelaying }] = useSetDelayMutation();

  // On an error keep showing the last known queue, with a warning
  if (!queue || queue.doctor._id !== doctorId) {
    return isError ? (
      <p className="py-20 text-center text-slate-500">
        The queue could not be loaded. Trying again...
      </p>
    ) : (
      <div className="flex justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-primary/30" />
      </div>
    );
  }

  const isBusy = isCalling || isFinishing || isChanging;
  const current = queue.patients.find((p) => p._id === queue.currentId);
  const waiting = queue.patients.filter((p) => p.queueStatus === "checked_in");
  const doneCount = queue.patients.filter((p) => p.queueStatus === "done").length;

  const run = async (action: Promise<unknown>) => {
    try {
      await action;
    } catch (error) {
      toast.error(getErrorMessage(error, "Something went wrong. Please try again."));
    }
  };

  const changeState = (
    patient: QueuePatient,
    state: "waiting" | "checked_in" | "skipped",
  ) =>
    run(
      setPatientState({ doctorId, appointmentId: patient._id, state }).unwrap(),
    );

  const finish = (outcome: "done" | "skipped") =>
    run(
      finishPatient({ doctorId, currentId: queue.currentId!, outcome }).unwrap(),
    );

  return (
    <div className="space-y-6">
      {isError && (
        <p role="alert" className="rounded-xl bg-red-50 text-red-700 px-4 py-3 text-sm">
          Connection lost. This queue may be out of date.
        </p>
      )}
      {!queue.isWorkingDay && (
        <p className="rounded-xl bg-amber-50 text-amber-800 px-4 py-3 text-sm">
          {queue.doctor.name} is not scheduled to work today.
        </p>
      )}

      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 grid md:grid-cols-[auto_1fr] gap-6 items-center">
        <div className="md:pr-8 md:border-r border-slate-100 md:min-w-44 text-center">
          <p className="text-sm text-slate-500">Now serving</p>
          <p className="text-6xl font-bold text-primary tabular-nums" data-testid="now-serving">
            {current?.serial ?? "–"}
          </p>
        </div>
        <div className="space-y-5">
          <div>
            <p className="text-lg font-bold text-slate-800">
              {current?.patientInfo.name ?? "No patient with the doctor"}
            </p>
            {current && (
              <p className="text-sm text-slate-500">
                {current.service}
                {current.patientInfo.isNewPatient && " · New patient"}
                {current.patientInfo.notes && ` · ${current.patientInfo.notes}`}
              </p>
            )}
            <p className="text-sm text-slate-500 mt-1">
              {waiting.length} waiting · {doneCount} done ·{" "}
              {formatAppointmentDay(queue.date)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              className="h-11 px-6 rounded-xl gap-2"
              disabled={isBusy || waiting.length === 0}
              onClick={() =>
                run(callNext({ doctorId, currentId: queue.currentId }).unwrap())
              }
            >
              <Megaphone className="w-4 h-4" />
              {current ? "Finish and call next" : "Call next patient"}
            </Button>
            {queue.currentId && (
              <>
                <Button
                  variant="outline"
                  className="h-11 rounded-xl gap-2"
                  disabled={isBusy}
                  onClick={() => finish("done")}
                >
                  <Check className="w-4 h-4" /> Finish
                </Button>
                <Button
                  variant="outline"
                  className="h-11 rounded-xl gap-2"
                  disabled={isBusy}
                  onClick={() => finish("skipped")}
                >
                  <UserX className="w-4 h-4" /> Did not come in
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
          Doctor is running late by
          <select
            value={queue.delayMinutes}
            disabled={isDelaying}
            onChange={(e) =>
              run(
                setDelay({ doctorId, minutes: Number(e.target.value) }).unwrap(),
              )
            }
            className="h-11 rounded-xl border border-slate-200 bg-white px-3"
          >
            {DELAYS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes === 0 ? "No delay" : `${minutes} minutes`}
              </option>
            ))}
          </select>
        </label>
        <Button
          variant="outline"
          className="h-11 rounded-xl gap-2"
          onClick={() => setIsAddingWalkIn(true)}
        >
          <UserPlus className="w-4 h-4" /> Add walk-in patient
        </Button>
      </div>

      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs">
              <th className="px-5 py-3 font-medium">Serial</th>
              <th className="px-5 py-3 font-medium">Patient</th>
              <th className="px-5 py-3 font-medium">Time</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {queue.patients.map((patient) => (
              <tr
                key={patient._id}
                className={cn(patient._id === queue.currentId && "bg-blue-50/40")}
              >
                <td className="px-5 py-4 text-xl font-bold text-slate-800 tabular-nums">
                  {patient.serial}
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-800">
                    {patient.patientInfo.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {patient.patientInfo.phone} · {patient.service}
                  </p>
                </td>
                <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                  {patient.isWalkIn ? "Walk-in" : patient.timeSlot}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap",
                      STATUS[patient.queueStatus].className,
                    )}
                  >
                    {STATUS[patient.queueStatus].label}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    {patient.queueStatus === "waiting" && (
                      <Button
                        size="sm"
                        className="rounded-lg"
                        disabled={isBusy}
                        onClick={() => changeState(patient, "checked_in")}
                      >
                        Arrived
                      </Button>
                    )}
                    {patient.queueStatus === "checked_in" && !patient.isWalkIn && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg"
                        disabled={isBusy}
                        onClick={() => changeState(patient, "waiting")}
                      >
                        Undo
                      </Button>
                    )}
                    {["waiting", "checked_in"].includes(patient.queueStatus) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg"
                        disabled={isBusy}
                        onClick={() => changeState(patient, "skipped")}
                      >
                        Skip
                      </Button>
                    )}
                    {patient.queueStatus === "skipped" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg gap-1"
                        disabled={isBusy}
                        onClick={() => changeState(patient, "checked_in")}
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Back in queue
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-lg"
                      aria-label={`Copy queue link for ${patient.patientInfo.name}`}
                      title="Copy queue link"
                      onClick={() => copyTrackingLink(patient.trackingToken)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {queue.patients.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                  No patients booked for today.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      <AdminModal
        isOpen={isAddingWalkIn}
        onClose={() => setIsAddingWalkIn(false)}
        title="Add walk-in patient"
      >
        <WalkInForm doctorId={doctorId} onClose={() => setIsAddingWalkIn(false)} />
      </AdminModal>
    </div>
  );
}
