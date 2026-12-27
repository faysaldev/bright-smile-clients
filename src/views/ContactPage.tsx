import Image from "next/image";
import { ArrowUpRight, Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import ContactForm from "@/src/components/site/ContactForm";
import PageTitle from "@/src/components/site/PageTitle";
import { Eyebrow } from "@/src/components/site/icons";
import patient from "@/src/assets/photos/patient-smile.webp";
import type { getClinicInfo } from "@/src/lib/clinicSettings";

export default function ContactPage({ clinic }: { clinic: ReturnType<typeof getClinicInfo> }) {
  return (
    <div className="landing">
      <section className="page-top lagoon-light grid items-start gap-x-[7vw] gap-y-10 lg:grid-cols-2">
        <div className="lg:pt-6">
          <Eyebrow>Contact Smile Cue</Eyebrow>
          <PageTitle accent="to listen.">We’re here</PageTitle>
          <div className="page-enter mt-6 flex flex-col items-start gap-2">
            <a href={clinic.phoneHref} className="page-link gap-3 text-2xl tracking-tight hover:text-accent sm:text-3xl">
              <Phone size={23} aria-hidden="true" />{clinic.phone}
            </a>
            <a href={`mailto:${clinic.contactEmail}`} className="page-link max-w-full gap-3 text-lg hover:text-accent">
              <Mail size={22} className="shrink-0" aria-hidden="true" />{clinic.contactEmail}
            </a>
            <a href={clinic.whatsappHref} target="_blank" rel="noopener noreferrer"
              className="site-button site-button-sm mt-2 bg-foreground text-white">
              <MessageCircle size={17} aria-hidden="true" /> Chat on WhatsApp
            </a>
            <h2 className="mt-8 flex items-center gap-3 text-xl font-medium tracking-tight">
              <Clock3 size={21} aria-hidden="true" /> Opening hours
            </h2>
            <dl className="mt-2 w-full max-w-110">
              {clinic.hoursRows.map(([day, hours]) => (
                <div key={day} className="flex justify-between gap-4 border-t border-foreground/20 py-3.5">
                  <dt className="text-mute">{day}</dt>
                  <dd className="text-right font-medium">{hours}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <ContactForm />
      </section>
      <section className="section two-columns items-center bg-pale">
        <div className="flex flex-col items-start gap-6">
          <span className="flex items-center gap-2"><MapPin size={20} aria-hidden="true" /> Visit the clinic</span>
          <h2 className="headline">{clinic.address}</h2>
          <a href={clinic.mapHref} target="_blank" rel="noopener noreferrer" className="site-button bg-white">
            Open in Google Maps <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
        {clinic.mapEmbedUrl ? (
          <iframe src={clinic.mapEmbedUrl} title="Map to the clinic" loading="lazy"
            className="panel aspect-video w-full border-0 bg-white" />
        ) : (
          <div className="page-image aspect-[1.6]">
            <Image src={patient} alt="A patient at a braces checkup" fill sizes="(min-width:1024px) 44vw,90vw" className="object-cover" />
          </div>
        )}
      </section>
    </div>
  );
}
