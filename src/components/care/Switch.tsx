import { cn } from "@/src/lib/utils";

export default function Switch({
  isOn,
  label,
  children,
  ...props
}: { isOn: boolean; label: string } & Omit<React.ComponentProps<"button">, "type">) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      className="flex min-h-11 items-center gap-2.5 text-[15px] disabled:opacity-60"
      {...props}
    >
      <span className={cn("w-12 rounded-full border border-[#6b8f8b] p-0.75 transition-colors duration-300", isOn ? "bg-accent" : "bg-white")}>
        <span
          className={cn(
            "block size-5 rounded-full transition-transform duration-500 ease-out-quint",
            isOn ? "translate-x-5 bg-white" : "bg-mute",
          )}
        />
      </span>
      {children}
    </button>
  );
}
