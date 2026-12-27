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
  { label: "Dashboard", href: "/admin-access", icon: "dashboard", roles: ["admin"] },
  { label: "Live queue", href: "/admin-access/queue", icon: "queue", roles: ALL },
  { label: "Bookings", href: "/admin-access/booking", icon: "bookings", roles: ["admin", "receptionist"] },
  { label: "Patients", href: "/admin-access/patients", icon: "patients", roles: ["admin", "doctor"] },
  { label: "My saved sets", href: "/admin-access/saved-sets", icon: "sets", roles: ["doctor"] },
  { label: "Prescriptions", href: "/admin-access/prescriptions", icon: "medicines", roles: ["admin", "doctor"], isHidden: true },
  { label: "Medicines and tests", href: "/admin-access/medicines", icon: "medicines", roles: ["admin"] },
  { label: "My schedule", href: "/admin-access/schedule", icon: "schedule", roles: ["doctor"] },
  { label: "Messages", href: "/admin-access/contact", icon: "messages", roles: ["admin"] },
  { label: "Treatments", href: "/admin-access/services", icon: "treatments", roles: ["admin"] },
  { label: "Doctors", href: "/admin-access/doctors", icon: "doctors", roles: ["admin"] },
  { label: "Staff", href: "/admin-access/staff", icon: "staff", roles: ["admin"] },
  { label: "Articles", href: "/admin-access/blog", icon: "articles", roles: ["admin"] },
  { label: "Stories", href: "/admin-access/testimonials", icon: "stories", roles: ["admin"] },
  { label: "Activity", href: "/admin-access/activity-logs", icon: "activity", roles: ["admin"] },
  { label: "Settings", href: "/admin-access/settings", icon: "settings", roles: ALL },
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
  role === "admin" ? "/admin-access" : "/admin-access/queue";

/** The dashboard's address is the start of every other one. */
export const isPageOpen = (href: string, pathname: string) =>
  pathname === href ||
  (href !== "/admin-access" && pathname.startsWith(`${href}/`));

export const canOpenPage = (role: StaffRole, pathname: string) =>
  getOwnPages(role).some(({ href }) => isPageOpen(href, pathname));
