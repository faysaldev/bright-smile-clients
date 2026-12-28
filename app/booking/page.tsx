import { buildPageMetadata } from "@/src/lib/metadata";
import { getClinic, getDoctors, getServices } from "@/src/lib/publicData";
import { sortTreatments } from "@/src/lib/treatments";
import BookingChoice from "@/src/Provider/BookingChoice";
import ReduxProvider from "@/src/Provider/ReduxProvider";
import BookingPage from "@/src/views/BookingPage";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Book an appointment",
  description:
    "Choose a treatment, a dentist and a free time. You get a serial number and a link to follow the queue.",
  path: "/booking",
});

export default async function Page() {
  const [services, doctors, clinic] = await Promise.all([
    getServices(),
    getDoctors(),
    getClinic(),
  ]);
  return (
    <ReduxProvider>
      <BookingChoice>
        <BookingPage services={sortTreatments(services)} doctors={doctors} clinic={clinic} />
      </BookingChoice>
    </ReduxProvider>
  );
}
