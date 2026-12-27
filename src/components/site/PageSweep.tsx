/** The two curves from the brand cover, in the top corner of a page. */
export default function PageSweep() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 415 200"
      className="page-sweep pointer-events-none absolute top-0 right-0 w-[clamp(15rem,40vw,42rem)]"
    >
      <path d="M0 0H415V200C330 95 170 18 0 0Z" fill="var(--color-foam)" />
      <path d="M120 0H415V140C345 66 245 16 120 0Z" fill="var(--color-lagoon)" />
    </svg>
  );
}
