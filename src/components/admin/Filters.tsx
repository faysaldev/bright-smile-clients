import { cn } from "@/src/lib/utils";

/** Buttons that narrow a list, with a search field on the right. */
export default function Filters<T extends string>({
  label,
  options,
  value,
  onChange,
  search,
  onSearch,
  searchLabel,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  search: string;
  onSearch: (search: string) => void;
  searchLabel: string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className={cn(
              "site-button site-button-sm",
              option === value ? "bg-foreground text-white" : "bg-white",
            )}
          >
            {option}
          </button>
        ))}
      </div>
      <input
        type="search"
        aria-label={searchLabel}
        placeholder={searchLabel}
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        className="field w-full sm:w-75"
      />
    </div>
  );
}
