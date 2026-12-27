"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import type { getClinicInfo } from "@/src/lib/clinicSettings";

export default function LayoutWrapper({
  clinic,
  children,
}: {
  clinic: ReturnType<typeof getClinicInfo>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/admin-access")) {
    return <div className="site flex-1">{children}</div>;
  }
  if (pathname === "/waiting-room" || /^\/(track|p)\//.test(pathname)) {
    return <main className="site flex-1">{children}</main>;
  }

  return (
    <div className="site flex flex-1 flex-col bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-semibold"
      >
        Skip to content
      </a>
      <Navbar clinic={clinic} />
      <main id="content" className="flex-1">{children}</main>
      <Footer clinic={clinic} />
    </div>
  );
}
