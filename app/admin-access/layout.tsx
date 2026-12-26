import AdminLayoutWrapper from "@/src/components/admin/AdminLayoutWrapper";
import SavedLoginGate from "@/src/Provider/SavedLoginGate";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Panel | BrightSmile",
  description: "Admin Management Dashboard",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SavedLoginGate>
      <AdminLayoutWrapper>{children}</AdminLayoutWrapper>
    </SavedLoginGate>
  );
}
