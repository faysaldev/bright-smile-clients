import type { Metadata } from "next";
import AdminShell from "@/src/components/admin/AdminShell";
import SavedLoginGate from "@/src/Provider/SavedLoginGate";

export const metadata: Metadata = {
  title: "Staff | BrightSmile",
  description: "For the staff of the clinic",
  robots: { index: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SavedLoginGate>
      <AdminShell>{children}</AdminShell>
    </SavedLoginGate>
  );
}
