export type StaffRole = "admin" | "receptionist" | "doctor";

export type PageIcon =
  | "dashboard"
  | "queue"
  | "bookings"
  | "schedule"
  | "messages"
  | "treatments"
  | "doctors"
  | "staff"
  | "articles"
  | "stories"
  | "activity"
  | "settings"
  | "medicines"
  | "patients"
  | "sets";

interface AdminPage {
  label: string;
  href: string;
  icon: PageIcon;
  roles: StaffRole[];
  /** Opened from other pages, so it is not in the menu. */
  isHidden?: boolean;
}

const ALL: StaffRole[] = ["admin", "receptionist", "doctor"];

// Decides the menu and who may open each page.
// The API checks every request as well.
const PAGES: AdminPage[] = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard", roles: ["admin"] },
  { label: "Live queue", href: "/dashboard/queue", icon: "queue", roles: ALL },
  { label: "Bookings", href: "/dashboard/booking", icon: "bookings", roles: ["admin", "receptionist"] },
  { label: "Patients", href: "/dashboard/patients", icon: "patients", roles: ["admin", "doctor"] },
  { label: "My saved sets", href: "/dashboard/saved-sets", icon: "sets", roles: ["doctor"] },
  { label: "Prescriptions", href: "/dashboard/prescriptions", icon: "medicines", roles: ["admin", "doctor"], isHidden: true },
  { label: "Medicines and tests", href: "/dashboard/medicines", icon: "medicines", roles: ["admin"] },
  { label: "My schedule", href: "/dashboard/schedule", icon: "schedule", roles: ["doctor"] },
  { label: "Messages", href: "/dashboard/contact", icon: "messages", roles: ["admin"] },
  { label: "Treatments", href: "/dashboard/services", icon: "treatments", roles: ["admin"] },
  { label: "Doctors", href: "/dashboard/doctors", icon: "doctors", roles: ["admin"] },
  { label: "Staff", href: "/dashboard/staff", icon: "staff", roles: ["admin"] },
  { label: "Articles", href: "/dashboard/blog", icon: "articles", roles: ["admin"] },
  { label: "Stories", href: "/dashboard/testimonials", icon: "stories", roles: ["admin"] },
  { label: "Activity", href: "/dashboard/activity-logs", icon: "activity", roles: ["admin"] },
  { label: "Settings", href: "/dashboard/settings", icon: "settings", roles: ALL },
];

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Admin",
  receptionist: "Reception",
  doctor: "Doctor",
};

export const isStaffRole = (role: unknown): role is StaffRole =>
  ALL.includes(role as StaffRole);

const getOwnPages = (role: StaffRole) =>
  PAGES.filter((page) => page.roles.includes(role));

export const getMenuPages = (role: StaffRole) =>
  getOwnPages(role).filter((page) => !page.isHidden);

export const getHomePage = (role: StaffRole) =>
  role === "admin" ? "/dashboard" : "/dashboard/queue";

/** The dashboard's address is the start of every other one. */
export const isPageOpen = (href: string, pathname: string) =>
  pathname === href ||
  (href !== "/dashboard" && pathname.startsWith(`${href}/`));

export const canOpenPage = (role: StaffRole, pathname: string) =>
  getOwnPages(role).some(({ href }) => isPageOpen(href, pathname));
