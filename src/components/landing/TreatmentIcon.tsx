import type { SmileView } from "./smileScene";

const crown = "M16 6C13 6 12 4 9 4 4 4 2 9 4 14c2 5 2 14 6 14 3 0 3-9 6-9s3 9 6 9c4 0 4-9 6-14 2-5 0-10-5-10-3 0-4 2-7 2Z";

export default function TreatmentIcon({ view }: { view: SmileView }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="size-8 shrink-0 text-accent">
      {view === "implant" ? (
        <path d="M8 14C5 9 5 3 11 3c2 0 3 1 5 1s3-1 5-1c6 0 6 6 3 11H8Zm4 0 1 10 3 5 3-5 1-10m-10 5 12-2m-11 6 10-2m-8 6 6-2" />
      ) : view === "aligners" ? (
        <path d="M3 11C3 7 6 5 9 8c2-2 5-2 7 0 2-2 5-2 7 0 3-3 6-1 6 3v8c0 7-26 7-26 0Zm0 3q13 7 26 0M9 8v9m7-9v10m7-10v9" />
      ) : view === "whitening" ? (
        <>
          <path d="M17 6c-3 1-5-2-8-2-5 0-7 5-5 10 2 5 2 14 6 14 3 0 3-9 6-9s3 9 6 9c3 0 4-7 5-11M8 12q-.5-3 2-3" />
          <path d="M24 1q.5 7 7 7-6.5.5-7 7-.5-6.5-7-7 6.5 0 7-7Z" />
        </>
      ) : (
        <>
          <path d={crown} />
          {view === "rootCanal" && <path d="M10 22c1-10 11-10 12 0m-6-8V9m-5 2 2 4m8-4-2 4" />}
        </>
      )}
    </svg>
  );
}
