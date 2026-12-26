"use client";

import Link from "next/link";
import { useDispatch } from "react-redux";
import {
  resetBooking,
  setDoctor,
  setService,
} from "@/src/redux/features/booking/bookingSlice";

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
  const dispatch = useDispatch();

  return (
    <Link
      href="/booking"
      className={className}
      onClick={() => {
        dispatch(resetBooking());
        if (serviceId) dispatch(setService(serviceId));
        if (doctorId) dispatch(setDoctor(doctorId));
      }}
    >
      {children}
    </Link>
  );
}
