import {
  Activity, CalendarDays, CalendarClock, ClipboardPlus, FileText, LayoutDashboard,
  ListOrdered, Mail, MessageSquareQuote, Pill, Settings, Stethoscope, Users, ContactRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PageIcon } from "@/src/lib/staffAccess";
import TreatmentIcon from "@/src/components/landing/TreatmentIcon";

const icons: Record<Exclude<PageIcon, "treatments">, LucideIcon> = {
  dashboard: LayoutDashboard, queue: ListOrdered, bookings: CalendarDays,
  schedule: CalendarClock, messages: Mail, articles: FileText, doctors: Stethoscope,
  staff: Users, stories: MessageSquareQuote, activity: Activity, medicines: Pill,
  patients: ContactRound, sets: ClipboardPlus, settings: Settings,
};

export default function MenuIcon({ name }: { name: PageIcon }) {
  if (name === "treatments") return <TreatmentIcon view="general" />;
  const Icon = icons[name];
  return <Icon size={19} strokeWidth={1.75} aria-hidden="true" />;
}
