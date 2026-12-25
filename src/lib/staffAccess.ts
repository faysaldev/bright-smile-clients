import {
  Briefcase,
  CalendarCheck,
  CalendarClock,
  FileText,
  History,
  LayoutDashboard,
  ListOrdered,
  type LucideIcon,
  MessageSquare,
  Settings,
  Star,
  User,
  Users,
} from "lucide-react";

export type StaffRole = "admin" | "receptionist" | "doctor";

interface AdminPage {
  label: string;
  href: string;
  category: string;
  icon: LucideIcon;
  roles: StaffRole[];
  hiddenInMenu?: boolean;
}

const ALL: StaffRole[] = ["admin", "receptionist", "doctor"];

// Decides the menu, the page search and who may open each page.
// The API checks every request as well.
const PAGES: AdminPage[] = [
  { label: "Dashboard", href: "/admin-access", category: "General", icon: LayoutDashboard, roles: ["admin"] },
  { label: "Live Queue", href: "/admin-access/queue", category: "Management", icon: ListOrdered, roles: ALL },
  { label: "Bookings", href: "/admin-access/booking", category: "Management", icon: CalendarCheck, roles: ["admin", "receptionist"] },
  { label: "My Schedule", href: "/admin-access/schedule", category: "Management", icon: CalendarClock, roles: ["doctor"] },
  { label: "Contacts", href: "/admin-access/contact", category: "Inquiries", icon: MessageSquare, roles: ["admin"] },
  { label: "Blogs", href: "/admin-access/blog", category: "Content", icon: FileText, roles: ["admin"] },
  { label: "Services", href: "/admin-access/services", category: "Management", icon: Briefcase, roles: ["admin"] },
  { label: "Doctors", href: "/admin-access/doctors", category: "Management", icon: User, roles: ["admin"] },
  { label: "Staff", href: "/admin-access/staff", category: "Management", icon: Users, roles: ["admin"] },
  { label: "Testimonials", href: "/admin-access/testimonials", category: "Content", icon: Star, roles: ["admin"] },
  { label: "Activity Logs", href: "/admin-access/activity-logs", category: "Audit", icon: History, roles: ["admin"], hiddenInMenu: true },
  { label: "Settings", href: "/admin-access/settings", category: "General", icon: Settings, roles: ALL },
];

export const ROLE_LABELS: Record<StaffRole, string> = {
  admin: "Admin",
  receptionist: "Reception",
  doctor: "Doctor",
};

export const isStaffRole = (role: unknown): role is StaffRole =>
  ALL.includes(role as StaffRole);

export const getPages = (role: StaffRole) =>
  PAGES.filter((page) => page.roles.includes(role));

export const getHomePage = (role: StaffRole) =>
  role === "admin" ? "/admin-access" : "/admin-access/queue";

export const canOpenPage = (role: StaffRole, pathname: string) =>
  role === "admin" ||
  getPages(role).some(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
