import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/src/components/site/icons";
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
  { label: "Staff login", href: "/dashboard/login" },
];
const linkClass = "inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline lg:pointer-fine:min-h-8";

export default function Footer({
  clinic,
}: {
  clinic: ReturnType<typeof getClinicInfo>;
}) {
  return (
    <footer className="p-2 text-white sm:p-3">
      <div className="panel bg-foreground px-3 pt-3 pb-6 sm:px-6 sm:pt-6 lg:px-[calc(clamp(1.25rem,5vw,4.5rem)-0.75rem)] lg:pt-14 lg:pb-8">
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1.5fr_0.8fr_1.2fr]">
          <div className="flex flex-col items-start gap-6 rounded-2xl bg-white/9 p-6 sm:p-8">
            <Link href="/" className="flex min-h-11 w-fit items-center">
              <Image src="/smile-cue-reverse.svg" alt="Smile Cue" width={1252} height={256} className="h-auto w-48" />
            </Link>
            <p className="text-lg">Pick a time online and follow the queue from your phone.</p>
            <address className="flex max-w-full flex-col items-start not-italic">
              <a href={clinic.phoneHref} className={`${linkClass} text-2xl tracking-tight`}>{clinic.phone}</a>
              <a href={`mailto:${clinic.contactEmail}`} className={`${linkClass} max-w-full wrap-anywhere underline`}>
                {clinic.contactEmail}
              </a>
            </address>
            <Link href="/booking" className="site-button bg-seafoam text-foreground">
              Book an appointment
              <Arrow />
            </Link>
          </div>
          <nav aria-label="Footer" className="max-lg:px-3 lg:pt-8">
            <p className="mb-3 text-mist">Quick links</p>
            <ul className="max-lg:columns-2 lg:pointer-fine:space-y-1">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-lg:px-3 lg:pt-8">
            <p className="mb-3 text-mist">Opening hours</p>
            <dl className="space-y-2.5">
              {clinic.hoursRows.map(([day, hours]) => (
                <div key={day} className="flex justify-between gap-3">
                  <dt>{day}</dt>
                  <dd className="text-right">{hours}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 mb-2 text-mist">Address</p>
            <a href={clinic.mapHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {clinic.address}
            </a>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-x-8 gap-y-3 text-sm text-mist max-lg:px-3">
          <p className="flex min-h-11 items-center lg:pointer-fine:min-h-8">© {new Date().getFullYear()} {clinic.clinicName}</p>
          <ul className="flex flex-wrap gap-x-5">
            {smallLinks.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
