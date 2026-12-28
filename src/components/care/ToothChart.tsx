import { MoveHorizontal } from "lucide-react";
import { cn } from "@/src/lib/utils";

const RIGHT = [8, 7, 6, 5, 4, 3, 2, 1];
const UPPER = [...RIGHT.map((n) => 10 + n), ...RIGHT.toReversed().map((n) => 20 + n)];
const LOWER = [...RIGHT.map((n) => 40 + n), ...RIGHT.toReversed().map((n) => 30 + n)];

/** All 32 teeth, numbered as dentists do. The patient's right is on the left. */
export default function ToothChart({
  value,
  onChange,
}: {
  value: number[];
  onChange: (teeth: number[]) => void;
}) {
  const toggle = (tooth: number) =>
    onChange(
      value.includes(tooth)
        ? value.filter((other) => other !== tooth)
        : [...value, tooth].sort((a, b) => a - b),
    );

  return (
    <div className="@container min-w-0">
      <p className="mb-2 flex items-center gap-2 text-sm text-mute @min-[800px]:hidden">
        <MoveHorizontal size={18} aria-hidden="true" /> Scroll sideways to see all teeth
      </p>
      <div className="overflow-x-auto overscroll-x-contain rounded-[18px]" role="group" aria-label="Teeth">
        <div className="flex min-w-200 flex-col @min-[800px]:min-w-0 gap-2 bg-foam p-4.5">
          <div aria-hidden="true" className="h-4.5 rounded-t-[10px] bg-seafoam" />
          <Row teeth={UPPER} chosen={value} onToggle={toggle} isUpper />
          <Row teeth={LOWER} chosen={value} onToggle={toggle} />
          <div aria-hidden="true" className="h-4.5 rounded-b-[10px] bg-seafoam" />
        </div>
      </div>
    </div>
  );
}

function Row({
  teeth,
  chosen,
  onToggle,
  isUpper,
}: {
  teeth: number[];
  chosen: number[];
  onToggle: (tooth: number) => void;
  isUpper?: boolean;
}) {
  return (
    <div className={cn("flex h-17 gap-0.75 px-1", isUpper ? "items-start" : "items-end")}>
      {teeth.map((tooth) => {
        const place = tooth % 10;
        return (
          <button
            key={tooth}
            type="button"
            aria-label={`Tooth ${tooth}`}
            aria-pressed={chosen.includes(tooth)}
            onClick={() => onToggle(tooth)}
            className={cn(
              "min-w-11 basis-0 bg-white text-sm font-medium tabular-nums transition-[height,background-color,color] duration-500 ease-out-quint hover:bg-pale aria-pressed:h-16.5 aria-pressed:bg-foreground aria-pressed:text-white",
              place > 5 ? "h-12.5 grow-[1.35]" : place === 3 ? "h-14.5 grow" : "h-13.5 grow",
              isUpper
                ? "rounded-[4px_4px_46%_46%/4px_4px_34%_34%]"
                : "rounded-[46%_46%_4px_4px/34%_34%_4px_4px]",
            )}
          >
            {tooth}
          </button>
        );
      })}
    </div>
  );
}
