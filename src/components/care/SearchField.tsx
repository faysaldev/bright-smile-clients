import CareIcon from "@/src/components/care/CareIcon";

export default function SearchField({
  label,
  placeholder,
  value,
  onChange,
  autoFocus,
  children,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
  /** A button at the end */
  children?: React.ReactNode;
}) {
  return (
    <div className="relative flex items-center gap-2 rounded-full border-[1.5px] border-foreground bg-white p-1.5">
      <span className="pointer-events-none absolute left-5"><CareIcon name="search" /></span>
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11.5 min-w-0 flex-1 rounded-full bg-transparent pr-2 pl-12 text-[17px]"
      />
      {children}
    </div>
  );
}
