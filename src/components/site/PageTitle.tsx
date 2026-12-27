import { cn } from "@/src/lib/utils";

/** The second line carries the same drawn smile as the home page. */
export default function PageTitle({
  children, accent, className,
}: {
  children: React.ReactNode;
  accent?: string;
  className?: string;
}) {
  return (
    <h1 className={cn("page-title", className)}>
      <span>{children}</span>
      {accent && (
        <>{" "}<span>
          {accent}
          <svg aria-hidden="true" viewBox="0 0 256 30" fill="none">
            <path d="M3 5C73 27 168 39 250 3" pathLength="1" />
          </svg>
        </span></>
      )}
    </h1>
  );
}
