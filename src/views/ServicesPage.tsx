import Image from "next/image";
import Link from "next/link";
import BookLink from "@/src/components/site/BookLink";
import PageSweep from "@/src/components/site/PageSweep";
import type { PublicService } from "@/src/lib/publicData";
import { getSummary, getTeethImage } from "@/src/lib/treatments";
import { cn, countOf } from "@/src/lib/utils";

const TILES = [
  { tile: "bg-foreground text-white", soft: "text-mist" },
  { tile: "bg-foam", soft: "text-mute" },
  { tile: "bg-foam", soft: "text-mute" },
  { tile: "bg-foreground text-white", soft: "text-mist" },
];

export default function ServicesPage({ services }: { services: PublicService[] }) {
  return (
    <>
      <section className="page-top relative isolate">
        <PageSweep />
        <div className="two-columns mb-12 items-end">
          <h1 className="display">
            {services.length > 0
              ? `${countOf(services.length, "treatment")}, priced up front`
              : "Treatments, priced up front"}
          </h1>
          <p className="lead max-w-115 text-mute">
            Each price is a range, because every mouth is different. Your
            dentist tells you the exact cost before starting.
          </p>
        </div>
        {services.length === 0 && (
          <p className="lead">
            The list is not available right now. Please try again in a few
            minutes.
          </p>
        )}
        <ul className="grid gap-5 lg:grid-cols-2">
          {services.map((service, index) => {
            const { tile, soft } = TILES[index % TILES.length];
            return (
              <li key={service._id} className="flex lg:last:odd:col-span-2">
                <Link
                  href={`/services/${service.slug}`}
                  className={cn(
                    "panel group flex w-full flex-col justify-between gap-6 overflow-hidden p-6 sm:p-8",
                    tile,
                  )}
                >
                  <span className="flex flex-wrap justify-between gap-x-8 gap-y-4">
                    <span className="flex max-w-105 flex-col gap-2.5">
                      <h2 className="headline-sm">{service.title}</h2>
                      <span className={soft}>{getSummary(service.description)}</span>
                    </span>
                    <span className="text-xl font-semibold">
                      {service.priceRange}
                      <span className={cn("block text-base font-normal", soft)}>
                        {service.duration}
                      </span>
                    </span>
                  </span>
                  <Image
                    src={getTeethImage(`${service.slug} ${service.title}`)}
                    alt=""
                    sizes="(min-width: 1024px) 40vw, 90vw"
                    className="h-60 w-full object-contain transition-[scale] duration-700 ease-out-quint group-hover:scale-105 sm:h-75"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="section two-columns bg-pale">
        <h2 className="headline">Not sure what you need?</h2>
        <div className="flex flex-col items-start gap-6">
          <p className="lead">
            Book any time and write what bothers you in the notes. The dentist
            looks first and explains your options, then you decide.
          </p>
          <BookLink className="site-button bg-accent text-white">
            Book an appointment
          </BookLink>
        </div>
      </section>
    </>
  );
}
