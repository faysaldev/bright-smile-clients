import Image from "next/image";
import Link from "next/link";
import { Clock3, Hand, MessagesSquare } from "lucide-react";
import mirror from "@/src/assets/photos/patient-mirror.webp";
import patient from "@/src/assets/photos/patient-smile.webp";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import TeamTiles from "@/src/components/landing/TeamTiles";
import BookingBanner from "@/src/components/site/BookingBanner";
import PageTitle from "@/src/components/site/PageTitle";
import type { PublicDoctor } from "@/src/lib/publicData";

const PROMISES = [
  {
    icon: MessagesSquare,
    title: "You know before we start",
    text: "We show you what we see, explain the options and tell you the price. Nothing begins until you say yes.",
  },
  {
    icon: Clock3,
    title: "Your time counts too",
    text: "Real appointment times, a live queue on your phone, and an honest note when the doctor is running late.",
  },
  {
    icon: Hand,
    title: "You can stop us",
    text: "Raise a hand and we stop. No explanation needed.",
  },
];

export default function AboutPage({ doctors }: { doctors: PublicDoctor[] }) {
  return (
    <div className="landing">
      <section className="page-top lagoon-light grid items-center gap-10 lg:grid-cols-2 lg:gap-[5vw]">
        <div>
          <Eyebrow>About Smile Cue</Eyebrow>
          <PageTitle accent="your pace.">Your visit,</PageTitle>
          <div className="page-enter">
            <p className="lead mt-6 max-w-115 text-mute">
              Dr. Elara Matthews started Smile Cue in 2009 to make a trip to the dentist feel less daunting.
              We start by listening, whether you’re here for a checkup or coming back after years away.
            </p>
            <Link href="/specialist" className="site-button mt-8 bg-foreground text-white">
              Meet our dentists <Arrow />
            </Link>
          </div>
        </div>
        <div className="page-image aspect-[1.1]">
          <Image src={mirror} fill priority alt="A patient looking at her smile in the dentist’s mirror"
            sizes="(min-width:1024px) 44vw,90vw" className="object-cover object-[40%_45%]" />
        </div>
      </section>
      <section className="section lagoon-deep grid items-center gap-10 lg:grid-cols-[.9fr_1fr] lg:gap-[7vw]">
        <div className="page-image aspect-[1.12] max-lg:order-last lg:aspect-[.94]">
          <Image src={patient} fill sizes="(min-width:1024px) 42vw,90vw"
            className="object-cover object-[60%_40%]" alt="A patient smiling during a braces checkup" />
        </div>
        <div>
          <h2 className="headline mb-9">What to expect when you visit</h2>
          {PROMISES.map(({ title, text, icon: Icon }) => (
            <div key={title} className="page-reveal flex gap-4 border-t border-white/25 py-5">
              <Icon size={24} aria-hidden="true" className="mt-1 shrink-0 text-seafoam" />
              <div>
                <h3 className="subhead">{title}</h3>
                <p className="mt-2 max-w-115 text-mist">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      {doctors.length > 0 && <TeamTiles doctors={doctors} />}
      <BookingBanner above={doctors.length ? "bg-background" : "bg-foreground"} />
    </div>
  );
}
