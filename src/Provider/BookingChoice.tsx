"use client";

import { useState } from "react";
import { takeBookingChoice } from "@/src/lib/bookingChoice";
import { resetBooking, setDoctor, setService } from "@/src/redux/features/booking/bookingSlice";
import { store } from "@/src/redux/store/store";

/** Starts a new booking with the treatment or dentist picked on another page. */
export default function BookingChoice({ children }: { children: React.ReactNode }) {
  // Before the first render, so the form never shows the earlier booking
  useState(() => {
    const choice = takeBookingChoice();
    if (!choice) return;
    store.dispatch(resetBooking());
    if (choice.serviceId) store.dispatch(setService(choice.serviceId));
    if (choice.doctorId) store.dispatch(setDoctor(choice.doctorId));
  });
  return children;
}
