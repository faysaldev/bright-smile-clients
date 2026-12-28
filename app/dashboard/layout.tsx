import type { Metadata } from "next";
import AdminShell from "@/src/components/admin/AdminShell";
import ReduxProvider from "@/src/Provider/ReduxProvider";
import SavedLoginGate from "@/src/Provider/SavedLoginGate";

export const metadata: Metadata = {
  title: "Staff",
  description: "For the staff of the clinic",
  robots: { index: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ReduxProvider>
      <SavedLoginGate>
        <AdminShell>{children}</AdminShell>
      </SavedLoginGate>
    </ReduxProvider>
  );
}
