import Image from "next/image";
import Link from "next/link";
import BookingBanner from "@/src/components/site/BookingBanner";
import BookLink from "@/src/components/site/BookLink";
import type { PublicService } from "@/src/lib/publicData";
import { getSummary, getTeethImage } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";

export default function ServiceDetailPage({ service }: { service: PublicService }) {
  const { title, description, longDescription, priceRange, duration } = service;
  const steps = service.process ?? [];
  const benefits = service.benefits ?? [];
  const lead = getSummary(description);
  const details = longDescription || description;

  return (
    <>
      <section className="page-top grid items-center gap-10 bg-foreground pb-0! text-white lg:grid-cols-2">
        <div className="rise flex flex-col items-start gap-6 lg:pb-16">
          <Link href="/services" className="py-2.5 text-[0.9375rem] underline underline-offset-4">
            All treatments
          </Link>
          <h1 className="display">{title}</h1>
          <p className="lead max-w-115 text-white/85">{lead}</p>
          <dl className="flex flex-wrap gap-10">
            {[["Price", priceRange], ["Time", duration]].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt className="text-sm text-mist">{label}</dt>
                    <dd className="subhead mt-1">{value}</dd>
                  </div>
                ),
            )}
          </dl>
          <BookLink serviceId={service._id} className="site-button bg-white text-foreground">
            Book this treatment
          </BookLink>
        </div>
        <Image
          src={getTeethImage(`${service.slug} ${title}`)}
          alt=""
          priority
          sizes="(min-width: 1024px) 45vw, 90vw"
          className="rise max-h-140 w-full object-contain"
        />
      </section>
      {(steps.length > 0 || details !== lead) && (
        <section className="section">
          <div className="two-columns">
            <h2 className="headline">What happens, step by step</h2>
            {details !== lead && <p className="lead text-mute">{details}</p>}
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step._id ?? index} className="flex flex-col gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "step-tooth",
                    index === steps.length - 1 ? "bg-accent text-white" : "bg-pale",
                  )}
                >
                  {index + 1}
                </span>
                <h3 className="subhead">{step.title}</h3>
                <p className="text-mute">{step.desc}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {benefits.length > 0 && (
        <section className="section two-columns bg-pale">
          <h2 className="headline">Why people choose it</h2>
          <ul>
            {benefits.map((benefit) => (
              <li
                key={benefit}
                className="border-t border-line-strong py-5 text-[1.375rem] leading-snug font-medium tracking-tight"
              >
                {benefit}
              </li>
            ))}
          </ul>
        </section>
      )}
      <BookingBanner teeth={benefits.length > 0 ? "bg-pale" : "bg-white"} />
    </>
  );
}
