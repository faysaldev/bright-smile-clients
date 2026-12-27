"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Arrow } from "@/src/components/site/icons";
import type { getClinicInfo } from "@/src/lib/clinicSettings";
import { cn } from "@/src/lib/utils";

const navLinks = [
  { label: "Home", href: "/" },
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
  pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

export default function Navbar({ clinic }: { clinic: ReturnType<typeof getClinicInfo> }) {
  const [open, setOpen] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const pathname = usePathname();
  const close = () => setOpen(false);
  const [days, hours] = clinic.hoursRows[0];

  useEffect(() => {
    const update = () => setIsAtTop(window.scrollY < 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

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
      <div className="gutter absolute inset-x-0 top-0 z-10 hidden h-11 items-center gap-8 bg-seafoam text-sm lg:flex">
        <a href={clinic.phoneHref} className="font-medium underline-offset-4 hover:underline">
          Call {clinic.phone}
        </a>
        <p>{days}, {hours}</p>
        <a
          href={clinic.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto font-medium underline-offset-4 hover:underline"
        >
          Chat on WhatsApp
        </a>
      </div>
      {/* Tapping anywhere outside the open menu closes it */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={close} aria-hidden="true" />
      )}
      <nav
        aria-label="Main"
        className={cn(
          "main-nav fixed top-3 z-50 flex min-h-15 items-center justify-between gap-4 rounded-full pr-2 pl-5",
          isAtTop && !open ? "main-nav-top bg-background lg:pl-0" : "bg-white shadow-[0_2px_16px_rgb(10_54_59/0.14)]",
        )}
      >
        <Link href="/" onClick={close} className="flex min-h-11 items-center rounded-lg">
          <Image src="/smile-cue.svg" alt="Smile Cue" width={1252} height={256} className="h-auto w-40" priority />
        </Link>

        <div className="hidden items-center lg:flex">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
              className="nav-link"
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
          <Arrow />
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="site-button site-button-sm bg-foreground text-white lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>

        <ul
          id="menu"
          inert={!open}
          className={cn(
            "menu-panel absolute inset-x-0 top-[calc(100%+0.5rem)] max-h-[calc(100svh-6rem)] overflow-y-auto rounded-3xl bg-white px-6 py-4 shadow-[0_24px_60px_rgb(10_54_59/0.28)] lg:hidden",
            open ? "menu-panel-open" : "invisible opacity-0",
          )}
        >
          {menuLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={close}
                aria-current={isCurrent(pathname, href) ? "page" : undefined}
                className="block py-2 text-[1.75rem] leading-tight font-medium tracking-tight aria-[current=page]:text-accent"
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
