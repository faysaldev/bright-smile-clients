import { ChevronLeft, ChevronRight } from "lucide-react";
import { getPageNumbers, type Page } from "@/src/lib/page";
import { cn } from "@/src/lib/utils";

/** Goes below a list, and stays away when everything fits on one page. */
export default function Pager({
  list,
  label,
  onOpen,
  className,
}: {
  list: Omit<Page<unknown>, "items"> | undefined;
  /** What is in the list, such as "bookings" */
  label: string;
  onOpen: (page: number) => void;
  className?: string;
}) {
  if (!list || list.pages < 2) return null;
  const { page, pages, pageSize, total } = list;
  const last = Math.min(page * pageSize, total);
  const step = (to: number, name: string, Icon: typeof ChevronLeft) => {
    const isEnd = to < 1 || to > pages;
    return (
      // Not disabled at the end, which would drop the keyboard focus
      <button
        type="button"
        aria-label={name}
        aria-disabled={isEnd}
        onClick={() => !isEnd && onOpen(to)}
        className="pager-button"
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    );
  };

  return (
    <nav aria-label={`Pages of ${label}`} className={cn("pager", className)}>
      <p role="status" className="text-[15px] text-mute">
        {((page - 1) * pageSize + 1).toLocaleString("en-US")} to {last.toLocaleString("en-US")} of{" "}
        {total.toLocaleString("en-US")} {label}
      </p>
      <div className="flex items-center gap-1">
        {step(page - 1, "Previous page", ChevronLeft)}
        <ol className="pager-numbers">
          {getPageNumbers(page, pages).map((number, index) => (
            <li key={number === "gap" ? `gap-${index}` : number}>
              {number === "gap" ? (
                <span aria-hidden="true" className="inline-grid w-6 place-items-center text-mute">…</span>
              ) : (
                <button
                  type="button"
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? "page" : undefined}
                  onClick={() => number !== page && onOpen(number)}
                  className="pager-button"
                >
                  {number}
                </button>
              )}
            </li>
          ))}
        </ol>
        <span aria-hidden="true" className="pager-short">{page} of {pages}</span>
        {step(page + 1, "Next page", ChevronRight)}
      </div>
    </nav>
  );
}
