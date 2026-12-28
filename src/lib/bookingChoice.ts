interface BookingChoice {
  serviceId?: string;
  doctorId?: string;
}

let choice: BookingChoice | null = null;

/** Remembers what was picked, until the booking page opens. */
export const setBookingChoice = (next: BookingChoice) => {
  choice = next;
};

export const takeBookingChoice = () => {
  const taken = choice;
  choice = null;
  return taken;
};
