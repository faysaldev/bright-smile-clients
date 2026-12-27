import { Search } from "lucide-react";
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
    <div className="staff-filters">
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
      <AdminSearch label={searchLabel} value={search} onChange={onSearch} />
    </div>
  );
}

export function AdminSearch({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="admin-search">
      <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-mute" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field"
      />
    </label>
  );
}
