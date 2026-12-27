import { ArrowUpRight } from "lucide-react";
import BookLink from "./BookLink";
import SmileEdge from "./SmileEdge";

export default function BookingBanner({
  title = "Ready to pick a time?",
  above = "bg-background",
  serviceId,
}: {
  title?: string;
  above?: string;
  serviceId?: string;
}) {
  return (
    <section className="lagoon-deep">
      <SmileEdge above={above} band="bg-lagoon" />
      <div className="gutter flex flex-wrap items-center justify-between gap-8 pt-10 pb-18 lg:pb-26">
        <div className="max-w-3xl space-y-4">
          <h2 className="headline page-reveal">{title}</h2>
          <p className="text-lg text-mist">Booking is free. We’ll confirm your appointment by email.</p>
        </div>
        <BookLink serviceId={serviceId} className="site-button min-h-14 bg-seafoam text-foreground">
          Book an appointment <ArrowUpRight size={18} aria-hidden="true" />
        </BookLink>
      </div>
    </section>
  );
}
