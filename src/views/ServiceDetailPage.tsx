import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import PageTitle from "@/src/components/site/PageTitle";
import WhiteningCompare from "@/src/components/landing/WhiteningCompare";
import Link from "next/link";
import BookingBanner from "@/src/components/site/BookingBanner";
import BookLink from "@/src/components/site/BookLink";
import TreatmentScene from "@/src/components/site/TreatmentScene";
import type { PublicService } from "@/src/lib/publicData";
import { getSummary, getView } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";

export default function ServiceDetailPage({ service }: { service: PublicService }) {
  const { title, description, longDescription, priceRange, duration } = service;
  const steps = service.process ?? [];
  const benefits = service.benefits ?? [];
  const lead = getSummary(description);
  const details = longDescription || description;
  const isWhitening = getView(service.slug + " " + title) === "whitening";
  const showSteps = steps.length > 0 || details !== lead;
  const lastSection = isWhitening ? "bg-background" : benefits.length ? "bg-pale" : showSteps ? "bg-foreground" : "bg-background";

  return (
    <div className="landing">
      <section className="page-top lagoon-light grid items-center gap-10 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <Link href="/services" className="page-back">
            <ArrowLeft size={18} aria-hidden="true" />
            All treatments
          </Link>
          <PageTitle>{title}</PageTitle>
          <p className="lead max-w-115 text-mute page-enter">{lead}</p>
          <dl className="page-enter flex w-full max-w-115 flex-wrap gap-5 border-y border-foreground/20 py-5 sm:gap-12">
            {[["Price", priceRange], ["Time", duration]].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt className="text-sm text-mute">{label}</dt>
                    <dd className="subhead mt-1">{value}</dd>
                  </div>
                ),
            )}
          </dl>
          <BookLink serviceId={service._id} className="site-button bg-accent text-white">
            Book this treatment <ArrowUpRight size={18} aria-hidden="true" />
          </BookLink>
        </div>
        <TreatmentScene name={`${service.slug} ${title}`} />
      </section>
      {showSteps && (
        <section className="section lagoon-deep">
          <div className="two-columns">
            <h2 className="headline">What happens, step by step</h2>
            {details !== lead && <p className="lead text-mist">{details}</p>}
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step._id ?? index} className="page-reveal flex flex-col gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "step-tooth",
                    index === steps.length - 1 ? "bg-seafoam text-foreground" : "bg-foam text-foreground",
                  )}
                >
                  {index + 1}
                </span>
                <h3 className="subhead">{step.title}</h3>
                <p className="text-mist">{step.desc}</p>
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
                className="page-reveal flex items-center gap-4 border-t border-line-strong py-5 text-[1.375rem] leading-snug font-medium tracking-tight"
              >
                <Check size={22} className="shrink-0 text-accent" aria-hidden="true" />{benefit}
              </li>
            ))}
          </ul>
        </section>
      )}
      {isWhitening && <WhiteningCompare />}
      <BookingBanner serviceId={service._id} above={lastSection} />
    </div>
  );
}
