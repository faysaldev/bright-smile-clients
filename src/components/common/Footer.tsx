import Link from "next/link";
import Image from "next/image";
import type { getClinicInfo } from "@/src/lib/clinicSettings";

const links = [
  { label: "Services", href: "/services" },
  { label: "Specialists", href: "/specialist" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
  { label: "Questions", href: "/faq" },
];
const smallLinks = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of service", href: "/terms" },
  { label: "Staff login", href: "/admin-access/login" },
];
const linkClass = "inline-block py-1 underline-offset-4 hover:underline";

export default function Footer({
  clinic,
}: {
  clinic: ReturnType<typeof getClinicInfo>;
}) {
  return (
    <footer className="gutter bg-foreground pt-18 pb-8 text-white">
      <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/" className="flex flex-col items-start gap-3 self-start">
          <Image
            src="/logo-mark.png"
            alt=""
            width={40}
            height={40}
            className="rounded-[10px] bg-white p-1.5"
          />
          <span className="subhead">BrightSmile</span>
        </Link>
        <nav aria-label="Footer">
          <ul className="space-y-1">
            {links.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="flex flex-col items-start gap-1.5 not-italic">
          <a href={clinic.phoneHref} className={linkClass}>{clinic.phone}</a>
          <a href={`mailto:${clinic.contactEmail}`} className={`${linkClass} max-w-full break-words`}>
            {clinic.contactEmail}
          </a>
          <span className="py-1">{clinic.address}</span>
        </address>
        <dl className="space-y-2.5">
          {clinic.hoursRows.map(([day, hours]) => (
            <div key={day} className="flex justify-between gap-3">
              <dt>{day}</dt>
              <dd className="text-right">{hours}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-16 flex flex-wrap justify-between gap-x-8 gap-y-4 text-sm text-mist">
        <p className="py-1">© {new Date().getFullYear()} {clinic.clinicName}</p>
        <ul className="flex flex-wrap gap-x-5">
          {smallLinks.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} className={linkClass}>{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
