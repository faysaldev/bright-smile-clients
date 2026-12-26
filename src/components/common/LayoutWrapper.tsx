"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hasOwnLayout =
    pathname?.startsWith("/admin-access") || pathname === "/waiting-room";

  if (hasOwnLayout) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-semibold"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="content" className="flex-1 pt-20">{children}</main>
      <Footer />
    </>
  );
}
