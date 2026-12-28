"use client";

import Link from "next/link";
import { setBookingChoice } from "@/src/lib/bookingChoice";

/** Opens the booking page with this treatment or dentist already chosen. */
export default function BookLink({
  serviceId,
  doctorId,
  className,
  children,
}: {
  serviceId?: string;
  doctorId?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href="/booking"
      className={className}
      onClick={() => setBookingChoice({ serviceId, doctorId })}
    >
      {children}
    </Link>
  );
}
