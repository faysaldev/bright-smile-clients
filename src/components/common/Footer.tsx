"use client";

import Link from "next/link";
import Image from "next/image";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import { getClinicInfo } from "@/src/lib/clinicSettings";

const links = [
  { label: "Services", href: "/services" },
  { label: "Specialists", href: "/specialist" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Questions", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

const smallLinks = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of service", href: "/terms" },
  { label: "Staff login", href: "/admin-access/login" },
];

const linkClass =
  "text-white/75 transition-colors duration-300 hover:text-white";

const Footer = () => {
  const { data: settings } = useGetSettingsQuery(undefined);
  const clinic = getClinicInfo(settings);

  return (
    <footer className="landing bg-foreground px-6 lg:px-16 pt-16 pb-8 text-white">
      <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1.5fr_1.5fr]">
        <Link href="/" className="flex items-center gap-3 self-start">
          <Image
            src="/logo-mark.png"
            alt=""
            width={40}
            height={40}
            className="rounded-lg bg-white p-1"
          />
          <span className="text-2xl font-semibold tracking-tight">BrightSmile</span>
        </Link>
        <nav aria-label="Footer">
          <ul className="space-y-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="space-y-3 not-italic">
          <a href={clinic.phoneHref} className={`block ${linkClass}`}>
            {clinic.phone}
          </a>
          <a
            href={`mailto:${clinic.contactEmail}`}
            className={`block break-words ${linkClass}`}
          >
            {clinic.contactEmail}
          </a>
          <p className="max-w-56 text-white/75">{clinic.address}</p>
        </address>
        <dl className="space-y-3">
          {clinic.hoursRows.map(([day, hours]) => (
            <div key={day} className="flex justify-between gap-4">
              <dt className="text-white/75">{day}</dt>
              <dd className="whitespace-nowrap text-right">{hours}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-16 flex flex-wrap justify-between gap-x-8 gap-y-4 text-sm text-white/70">
        <p>
          © {new Date().getFullYear()} {clinic.clinicName}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {smallLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="hover:text-white">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
};

export default Footer;
