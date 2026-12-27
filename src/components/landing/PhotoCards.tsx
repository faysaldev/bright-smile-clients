import Image from "next/image";
import Link from "next/link";
import patient from "@/src/assets/photos/patient-smile.webp";
import mirror from "@/src/assets/photos/patient-mirror.webp";
import { Arrow, Eyebrow } from "@/src/components/site/icons";

export default function PhotoCards() {
  return (
    <section id="visit" className="section grid scroll-mt-14 items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-[8vw]">
      <div className="visit-photos">
        <div className="visit-main">
          <Image src={patient} fill sizes="(min-width: 1024px) 40vw, 85vw"
            className="object-cover object-[60%_40%]" alt="A patient smiling during a braces checkup" />
        </div>
        <div className="visit-detail">
          <Image src={mirror} fill sizes="(min-width: 1024px) 18vw, 42vw"
            className="object-cover" alt="A dentist sharing a mirror with a patient" />
        </div>
      </div>
      <div>
        <Eyebrow>About Smile Cue</Eyebrow>
        <h2 className="headline">A little more time for your questions.</h2>
        <p className="mt-6 max-w-110 text-lg text-mute">
          Tell us what’s on your mind, even if it’s been years since your last visit.
          We’ll show you what we see, talk through your options, and explain the cost before you decide.
        </p>
        <Link href="/about" className="site-button mt-8 bg-foreground text-white">
          Get to know us <Arrow />
        </Link>
      </div>
    </section>
  );
}
