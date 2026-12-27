import { cn } from "@/src/lib/utils";

/** One choice out of a few, side by side. */
export default function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format = String,
  className,
}: {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  format?: (option: T) => string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex min-w-0 flex-wrap gap-0.5 rounded-[1.625rem] bg-pale p-1", className)}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="min-h-11 flex-auto rounded-full px-2 text-sm font-medium whitespace-nowrap transition-colors duration-300 hover:bg-foam aria-pressed:bg-foreground aria-pressed:text-white sm:px-4"
        >
          {format(option)}
        </button>
      ))}
    </div>
  );
}

/** Shows whether a card is chosen. */
export function CheckMark({ isOn }: { isOn: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6.5 shrink-0 items-center justify-center rounded-full",
        isOn ? "bg-foreground text-white" : "border-[1.5px] border-[#6b8f8b] bg-white",
      )}
    >
      {isOn && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.500l4.500 4.500L19 7.500" />
        </svg>
      )}
    </span>
  );
}
