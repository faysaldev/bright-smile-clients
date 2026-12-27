import { Inbox, RefreshCw } from "lucide-react";

/** What a page shows while its list loads, fails to load or has nothing in it. */
export default function ListState({
  isError,
  onRetry,
  empty,
}: {
  isError: boolean;
  onRetry: () => void;
  /** Leave out while the list is still loading. */
  empty?: string;
}) {
  if (isError) {
    return (
      <div role="alert" className="admin-panel flex flex-col items-start gap-4 p-6">
        <p>This did not load. Check your connection and try again.</p>
        <button type="button" onClick={onRetry} className="site-button site-button-sm bg-pale">
          <RefreshCw size={16} aria-hidden="true" /> Try again
        </button>
      </div>
    );
  }
  if (empty) {
    return (
      <p role="status" className="admin-panel flex flex-col items-center gap-4 px-6 py-12 text-center text-mute">
        <Inbox size={40} strokeWidth={1.5} aria-hidden="true" className="text-accent" />
        {empty}
      </p>
    );
  }
  return (
    <div aria-label="Loading" role="status" className="admin-panel flex flex-col gap-4 p-6">
      {[0, 1, 2, 3].map((row) => (
        <span key={row} className="h-11 animate-pulse rounded-lg bg-pale motion-reduce:animate-none" />
      ))}
    </div>
  );
}
