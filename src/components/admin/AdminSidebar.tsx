"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  MessageSquare,
  FileText,
  Briefcase,
  Star,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { logout } from "@/src/redux/features/auth/authSlice";
import { useAppDispatch } from "@/src/redux/hooks";

const navItems = [
  { label: "Dashboard", href: "/admin-access", icon: LayoutDashboard },
  { label: "Bookings", href: "/admin-access/booking", icon: CalendarCheck },
  { label: "Contacts", href: "/admin-access/contact", icon: MessageSquare },
  { label: "Blogs", href: "/admin-access/blog", icon: FileText },
  { label: "Services", href: "/admin-access/services", icon: Briefcase },
  { label: "Doctors", href: "/admin-access/doctors", icon: User },
  { label: "Testimonials", href: "/admin-access/testimonials", icon: Star },
  { label: "Settings", href: "/admin-access/settings", icon: Settings },
];

export default function AdminSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logout());
    router.push("/admin-access/login");
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
        />
      )}
      <aside
        className={`w-64 shrink-0 bg-white border-r border-slate-200 flex-col h-dvh top-0 fixed left-0 z-50 md:sticky md:z-auto md:flex ${
          isOpen ? "flex" : "hidden"
        }`}
      >
      <div className="h-16 flex items-center px-6 border-b border-slate-200">
        <Link href="/admin-access" className="flex items-center gap-2">
          <Image
            src="/logo-bg.png"
            alt="BrightSmile Admin"
            width={96}
            height={32}
            className="h-8 w-auto"
          />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (pathname.startsWith(item.href) && item.href !== "/admin-access");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-200">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
      </aside>
    </>
  );
}
