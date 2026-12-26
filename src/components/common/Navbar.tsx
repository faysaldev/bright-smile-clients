"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import { getClinicInfo } from "@/src/lib/clinicSettings";
import { cn } from "@/src/lib/utils";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Specialists", href: "/specialist" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const isCurrent = (pathname: string, href: string) =>
  pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { data: settings } = useGetSettingsQuery(undefined);
  const clinic = getClinicInfo(settings);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    // The menu only exists on small screens
    const wide = window.matchMedia("(min-width: 1024px)");
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header className="landing text-foreground">
      <nav
        aria-label="Main"
        className="fixed inset-x-4 top-4 z-50 mx-auto flex h-14 max-w-fit items-center gap-2 rounded-2xl bg-white/85 p-2 pl-3 shadow-[0_1px_2px_rgb(8_50_74/0.12)] backdrop-blur-xl max-lg:max-w-none max-lg:justify-between"
      >
        <Link
          href="/"
          onClick={close}
          className="flex items-center gap-2 rounded-lg lg:mr-6"
        >
          <Image src="/logo-mark.png" alt="" width={32} height={32} priority />
          <span className="text-lg font-semibold tracking-tight">BrightSmile</span>
        </Link>

        <div className="hidden lg:flex items-center">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
              className="rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-300 hover:bg-foreground/5 aria-[current=page]:bg-secondary aria-[current=page]:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href="/booking"
          className="hidden lg:flex h-10 items-center rounded-lg bg-foreground px-4 ml-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-accent active:scale-[0.98]"
        >
          Book an appointment
        </Link>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className="relative size-11 rounded-lg lg:hidden"
        >
          {[0, 1].map((line) => (
            <span
              key={line}
              className={cn(
                "absolute left-1/2 top-1/2 h-0.5 w-5 -translate-1/2 rounded-full bg-current transition-[rotate,margin] duration-500 ease-out-quint",
                line === 0
                  ? open ? "rotate-45" : "-mt-1"
                  : open ? "-rotate-45" : "mt-1",
              )}
            />
          ))}
        </button>
      </nav>

      <div
        id="mobile-menu"
        inert={!open}
        data-lenis-prevent
        className={cn(
          "fixed inset-0 z-40 flex flex-col overflow-y-auto bg-white/95 px-6 pt-28 pb-10 backdrop-blur-xl transition-opacity duration-300 lg:hidden",
          open ? "menu-open" : "pointer-events-none opacity-0",
        )}
      >
        <ul className="space-y-2">
          {navLinks.map((link, index) => (
            <li
              key={link.href}
              className="menu-link"
              style={{ "--i": index } as React.CSSProperties}
            >
              <Link
                href={link.href}
                onClick={close}
                aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                className="block py-1 text-4xl font-semibold tracking-tight aria-[current=page]:text-accent"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div
          className="menu-link mt-auto space-y-4 pt-10"
          style={{ "--i": navLinks.length } as React.CSSProperties}
        >
          <Link
            href="/booking"
            onClick={close}
            className="landing-button w-full bg-accent text-white"
          >
            Book an appointment
          </Link>
          <a href={clinic.phoneHref} className="landing-link block text-center">
            Call {clinic.phone}
          </a>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
