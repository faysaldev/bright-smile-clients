import { getFormKind } from "@/src/lib/doses";

const PATHS = {
  search: "M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L20 20",
  plus: "M12 5v14M5 12h14",
  check: "M5 12.500l4.500 4.500L19 7.500",
  warn: "M12 4L2.500 20h19zM12 10v4.500M12 17.300v.2",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  arrow: "M4 12h16M14 6l6 6-6 6",
  upload: "M12 16V5M7 10l5-5 5 5M4 19h16",
  sun: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v2M12 19v2M3 12h2M19 12h2",
  noon: "M12 7a5 5 0 100 10 5 5 0 000-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M19 5l-1.400 1.400M6.400 17.600L5 19",
  moon: "M20 14.500A8 8 0 019.500 4 8 8 0 1020 14.500z",
  capsule: "M9 20a5 5 0 01-5-8l7-7a5 5 0 018 6l-7 8a5 5 0 01-3 1zM8 9l7 7",
  tablet:
    "M3.500 10c0-2.800 3.800-5 8.500-5s8.500 2.200 8.500 5-3.800 5-8.500 5-8.500-2.200-8.500-5zM3.500 10v4c0 2.800 3.800 5 8.500 5s8.500-2.200 8.500-5v-4M8.500 12l7-4",
  bottle: "M9 3h6v4H9zM10 7l-3 4v8a2 2 0 002 2h6a2 2 0 002-2v-8l-3-4M7 14h10",
  tube: "M8 3h8l1 14H7zM9 17h6v4H9z",
  scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 8c-1.500 0-2 1.500-1.500 3 .5 1 .5 2 1 4 .3 1 1 1 1.300 0l.7-2h3l.7 2c.3 1 1 1 1.300 0 .5-2 .5-3 1-4 .5-1.500 0-3-1.500-3-1 0-1.500.5-3 .5S10 8 9 8z",
  file: "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
  down: "M12 4v11M7 11l5 5 5-5M5 20h14",
  print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z",
  mail: "M3 6h18v12H3zM3 7l9 7 9-7",
  star: "M12 3.5l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z",
  drop: "M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z",
  needle: "M18 2l4 4M20 4l-5 5M9 7l8 8-6 6H7l-3-3v-4zM4 20l-2 2M12 10l-2 2M15 13l-2 2",
};

export type CareIconName = keyof typeof PATHS;

const FORM_ICONS: Record<ReturnType<typeof getFormKind>, CareIconName> = {
  Tablet: "tablet",
  Capsule: "capsule",
  Liquid: "bottle",
  Mouthwash: "bottle",
  Gel: "tube",
  Drops: "drop",
  Spray: "bottle",
  Inhaler: "bottle",
  Injection: "needle",
  Suppository: "capsule",
  Powder: "tablet",
  Other: "tablet",
};

export const getFormIcon = (form: string) => FORM_ICONS[getFormKind(form)];

export default function CareIcon({
  name,
  size = 22,
  isFilled,
}: {
  name: CareIconName;
  size?: number;
  isFilled?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? "currentColor" : "none"}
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
