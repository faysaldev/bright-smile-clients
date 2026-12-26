"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/src/lib/utils";

const navLinks = [
  { label: "Services", href: "/services" },
  { label: "Specialists", href: "/specialist" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];
const menuLinks = [
  ...navLinks,
  { label: "Questions", href: "/faq" },
  { label: "Book an appointment", href: "/booking" },
];

const isCurrent = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header>
      {/* Tapping anywhere outside the open menu closes it */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={close} aria-hidden="true" />
      )}
      <nav
        aria-label="Main"
        className="fixed inset-x-[clamp(0.75rem,5vw,4.5rem)] top-4 z-50 flex min-h-15 items-center justify-between gap-4 rounded-[14px] bg-white pl-4 pr-2 shadow-[0_1px_3px_rgb(8_50_74/0.16)]"
      >
        <Link href="/" onClick={close} className="flex min-h-11 items-center gap-2.5 rounded-lg">
          <Image src="/logo-mark.png" alt="" width={34} height={34} priority />
          <span className="text-[1.1875rem] font-semibold tracking-tight">BrightSmile</span>
        </Link>

        <div className="hidden lg:flex items-center gap-0.5">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
              className="rounded-lg px-3.5 py-2.5 text-[0.9375rem] font-medium transition-colors duration-300 hover:bg-pale aria-[current=page]:bg-sky"
            >
              {label}
            </Link>
          ))}
        </div>

        <Link
          href="/booking"
          className="site-button site-button-sm hidden bg-foreground text-white lg:inline-flex"
        >
          Book an appointment
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="site-button site-button-sm bg-pale lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>

        <ul
          id="menu"
          inert={!open}
          className={cn(
            "menu-panel absolute inset-x-0 top-[calc(100%+0.5rem)] max-h-[calc(100svh-6rem)] overflow-y-auto rounded-[14px] bg-white px-6 py-4 shadow-[0_24px_60px_rgb(8_50_74/0.28)] lg:hidden",
            open ? "menu-panel-open" : "invisible opacity-0",
          )}
        >
          {menuLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={close}
                aria-current={isCurrent(pathname, href) ? "page" : undefined}
                className="block py-2 text-[1.75rem] leading-tight font-semibold tracking-tight aria-[current=page]:text-accent"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
