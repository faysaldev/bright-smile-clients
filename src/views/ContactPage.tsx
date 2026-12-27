import ContactForm from "@/src/components/site/ContactForm";
import PageSweep from "@/src/components/site/PageSweep";
import type { getClinicInfo } from "@/src/lib/clinicSettings";

export default function ContactPage({
  clinic,
}: {
  clinic: ReturnType<typeof getClinicInfo>;
}) {
  return (
    <>
      <section className="page-top relative isolate grid gap-x-18 gap-y-14 lg:grid-cols-2">
        <PageSweep />
        <div className="flex flex-col items-start gap-8">
          <h1 className="display">Talk to a person</h1>
          <a
            href={clinic.phoneHref}
            className="headline text-accent underline decoration-3 underline-offset-8"
          >
            {clinic.phone}
          </a>
          <div className="flex flex-wrap gap-3">
            <a
              href={clinic.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="site-button site-button-sm bg-foreground text-white"
            >
              Chat on WhatsApp
            </a>
            <a href={`mailto:${clinic.contactEmail}`} className="site-button site-button-sm bg-foam">
              {clinic.contactEmail}
            </a>
          </div>
          <dl className="w-full max-w-105">
            {clinic.hoursRows.map(([day, hours]) => (
              <div key={day} className="flex justify-between gap-4 border-t border-line-strong py-3.5">
                <dt>{day}</dt>
                <dd className="font-semibold">{hours}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ContactForm />
      </section>
      <section className="section two-columns items-center bg-pale">
        <div className="flex flex-col items-start gap-6">
          <h2 className="headline">{clinic.address}</h2>
          <a
            href={clinic.mapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="site-button bg-white"
          >
            Open in Google Maps
          </a>
        </div>
        {clinic.mapEmbedUrl && (
          <iframe
            src={clinic.mapEmbedUrl}
            title="Map to the clinic"
            loading="lazy"
            className="panel aspect-video w-full border-0 bg-white"
          />
        )}
      </section>
    </>
  );
}
