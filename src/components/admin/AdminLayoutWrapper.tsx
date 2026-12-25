"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { useAppSelector } from "@/src/redux/hooks";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { canOpenPage, getHomePage } from "@/src/lib/staffAccess";

export default function AdminLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = useAppSelector(selectCurrentUser);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin-access/login";
  const isAllowed = !!user && canOpenPage(user.role, pathname);

  useEffect(() => {
    if (!user && !isLoginPage) {
      router.replace("/admin-access/login");
    } else if (user && (isLoginPage || !isAllowed)) {
      router.replace(getHomePage(user.role));
    }
  }, [user, isLoginPage, isAllowed, router]);

  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-background font-body">{children}</div>
    );
  }

  if (!user || !isAllowed) {
    return null; // Or a loading spinner
  }

  return (
    <div className="min-h-screen bg-background font-body flex">
      {/* Sidebar Navigation */}
      <AdminSidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader onMenuClick={() => setIsMenuOpen(true)} />
        <main className="flex-1 p-6 lg:p-10 overflow-auto bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  );
}
