import { cn } from "@/src/lib/utils";

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4 shrink-0", className)}>
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  );
}

/** A short label with a spark, above a section heading. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("mb-4 flex items-center gap-2 text-sm font-medium", className)}>
      <svg viewBox="0 0 16 16" fill="var(--color-lagoon)" aria-hidden="true" className="size-4">
        <path d="M8 0c.6 5 3 7.400 8 8-5 .6-7.400 3-8 8-.6-5-3-7.400-8-8 5-.6 7.400-3 8-8Z" />
      </svg>
      {children}
    </p>
  );
}
