import type { QueueTooth, ToothState } from "@/src/components/site/QueueTeeth";
import type { Queue, QueueStatus } from "@/src/redux/features/queue/queueApi";

const STATES: Record<QueueStatus, ToothState> = {
  waiting: "away",
  checked_in: "here",
  in_progress: "now",
  done: "done",
  skipped: "skipped",
};

/**
 * The part of the day's queue that matters now: up to two patients who were
 * already seen, then the ones still to come.
 */
export const getQueueTeeth = (queue: Queue, max: number): QueueTooth[] => {
  const { patients } = queue;
  const next = patients.findIndex(
    ({ queueStatus }) => !["done", "skipped"].includes(queueStatus),
  );
  const last = Math.max(0, patients.length - max);
  const start = next === -1 ? last : Math.min(last, Math.max(0, next - 2));
  return patients
    .slice(start, start + max)
    .map(({ serial, queueStatus }) => ({ serial, state: STATES[queueStatus] }));
};
