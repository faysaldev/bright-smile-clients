import { cn } from "@/src/lib/utils";

export type ToothState = "done" | "now" | "here" | "away" | "skipped" | "you";

const LABELS: Record<ToothState, string> = {
  done: "done",
  now: "with the doctor",
  here: "waiting",
  away: "not here yet",
  skipped: "skipped",
  you: "you",
};

export interface QueueTooth {
  serial: number;
  state: ToothState;
  className?: string;
}

/** The queue as a row of teeth, one for each serial number. */
export default function QueueTeeth({
  teeth,
  fill = 0,
  label = "The queue",
  className,
}: {
  teeth: QueueTooth[];
  /** Adds plain teeth without a number until the row has this many. */
  fill?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("queue-teeth overflow-hidden", className)}>
      <div aria-hidden="true" className="queue-gum" />
      <ol aria-label={label} className="flex items-start gap-1 px-1.5">
        {teeth.map(({ serial, state, className: toothClass }) => (
          <li
            key={serial}
            data-state={state}
            aria-label={`Number ${serial}, ${LABELS[state]}`}
            className={cn("queue-tooth", toothClass)}
          >
            <span data-long={serial >= 100 || undefined}>{serial}</span>
          </li>
        ))}
        {Array.from({ length: Math.max(0, fill - teeth.length) }, (_, index) => (
          <li key={`empty-${index}`} aria-hidden="true" data-state="empty" className="queue-tooth" />
        ))}
      </ol>
    </div>
  );
}
