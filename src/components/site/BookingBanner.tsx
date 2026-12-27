import BookLink from "./BookLink";
import SmileEdge from "./SmileEdge";

/** The last section of a page. `above` is the colour of the section before it. */
export default function BookingBanner({
  title = "Pick a time and you are in.",
  above = "bg-background",
}: {
  title?: string;
  above?: string;
}) {
  return (
    <section className="bg-lagoon text-white">
      <SmileEdge above={above} />
      <div className="gutter flex flex-wrap items-end justify-between gap-8 pt-14 pb-20 lg:pb-26">
        <div className="max-w-3xl space-y-4">
          <h2 className="display">{title}</h2>
          <p className="text-2xl">Free to book. The clinic confirms by email.</p>
        </div>
        <BookLink className="site-button bg-white text-foreground">
          Book an appointment
        </BookLink>
      </div>
    </section>
  );
}
