"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { CalendarDays, Clock3, Phone, MessageCircle } from "lucide-react";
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
  const toggle = useRef<HTMLButtonElement>(null);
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
    const desktop = matchMedia("(min-width: 64rem)");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    window.addEventListener("popstate", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", close);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header>
      <div className="gutter absolute inset-x-0 top-0 z-10 hidden h-10 items-center gap-8 bg-foam text-[13px] lg:flex">
        <a href={clinic.phoneHref} className="flex h-full items-center gap-2 font-medium underline-offset-4 hover:underline">
          <Phone size={15} aria-hidden="true" /> {clinic.phone}
        </a>
        <p className="flex items-center gap-2"><Clock3 size={15} aria-hidden="true" /> {days}, {hours}</p>
        <a
          href={clinic.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto flex h-full items-center gap-2 font-medium underline-offset-4 hover:underline"
        >
          <MessageCircle size={16} aria-hidden="true" /> Chat on WhatsApp
        </a>
      </div>
      {/* Tapping anywhere outside the open menu closes it */}
      {open && (
        <div className="fixed inset-0 z-40 touch-none bg-foreground/20 lg:hidden" onClick={close} aria-hidden="true" />
      )}
      <nav
        aria-label="Main"
        onBlur={(event) => {
          if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
        }}
        className={cn(
          "main-nav fixed top-3 z-50 flex min-h-15 items-center justify-between gap-4 rounded-full pr-2 pl-5",
          isAtTop && !open
            ? "main-nav-top bg-transparent lg:px-0"
            : "bg-white shadow-[0_2px_16px_rgb(10_54_59/0.14)]",
          !isAtTop && !open && "main-nav-compact",
        )}
      >
        <Link href="/" onClick={close} className="flex min-h-11 items-center rounded-lg">
          <span className="nav-logo">
            <Image src="/smile-cue.svg" alt="Smile Cue" width={1252} height={256} priority />
          </span>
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
          <CalendarDays size={17} aria-hidden="true" /> Book an appointment
        </Link>
        <button
          type="button"
          ref={toggle}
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
            "menu-panel absolute top-[calc(100%+0.5rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-3xl bg-white px-6 py-4 shadow-[0_24px_60px_rgb(10_54_59/0.28)] lg:hidden",
            open ? "menu-panel-open" : "invisible opacity-0",
          )}
        >
          {menuLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={close}
                aria-current={isCurrent(pathname, href) ? "page" : undefined}
                className="flex min-h-11 items-center py-2 text-[clamp(1.25rem,4svh,1.75rem)] leading-tight font-medium tracking-tight aria-[current=page]:text-accent"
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
