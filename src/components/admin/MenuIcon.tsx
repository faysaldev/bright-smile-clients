import type { PageIcon } from "@/src/lib/staffAccess";

const PATHS: Record<PageIcon, string> = {
  dashboard: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  queue: "M4 6h16M4 12h10M4 18h6M18 13v7M15 17l3 3 3-3",
  bookings: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  schedule: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2",
  messages: "M4 5h16v11H9l-5 4z",
  articles: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  treatments:
    "M7 4c-3 0-4 3-3 6 1 2 1 4 2 8 .5 2 2 2 2.5 0L10 14h4l1.5 4c.5 2 2 2 2.5 0 1-4 1-6 2-8 1-3 0-6-3-6-2 0-3 1-5 1S9 4 7 4z",
  doctors: "M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-4 3-6 8-6s8 2 8 6",
  staff:
    "M9 5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM2 20c0-4 3-5 7-5s7 1 7 5M16 5a3.5 3.5 0 010 7M18 15c3 .5 4 2 4 5",
  stories: "M4 5h16v12H12l-5 4v-4H4zM8 9h8M8 13h5",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  medicines: "M9 20a5 5 0 01-5-8l7-7a5 5 0 018 6l-7 8a5 5 0 01-3 1zM8 9l7 7",
  patients: "M9 5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM2 20c0-4 3-5 7-5s7 1 7 5M19 8v6M16 11h6",
  sets: "M6 4h12v16l-6-4-6 4z",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
};

export default function MenuIcon({ name }: { name: PageIcon }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
