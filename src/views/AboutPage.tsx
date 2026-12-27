import Image from "next/image";
import Link from "next/link";
import teeth from "@/src/assets/teeth/teeth-side.webp";
import BookingBanner from "@/src/components/site/BookingBanner";
import PageSweep from "@/src/components/site/PageSweep";
import type { PublicDoctor } from "@/src/lib/publicData";

const PROMISES = [
  {
    title: "You know before we start",
    text: "We show you what we see, explain the options and tell you the price. Nothing begins until you say yes.",
  },
  {
    title: "Your time counts too",
    text: "Real appointment times, a live queue on your phone, and an honest note when the doctor is running late.",
  },
  {
    title: "You can stop us",
    text: "Raise a hand and we stop. No explanation needed.",
  },
];

export default function AboutPage({ doctors }: { doctors: PublicDoctor[] }) {
  return (
    <>
      <section className="page-top isolate relative">
        <PageSweep />
        <h1 className="display-lg rise max-w-300">
          Good dentistry should not feel like a test of courage.
        </h1>
        <div className="two-columns mt-14 items-center">
          <p className="lead max-w-120">
            Dr. Elara Matthews started Smile Cue in 2009, with one aim: care
            that is easy to reach and free of fear. It is still how we decide
            things.
          </p>
          <div className="panel bg-lagoon p-[8%]">
            <Image
              src={teeth}
              alt=""
              priority
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="w-full"
            />
          </div>
        </div>
      </section>
      <section className="section">
        <h2 className="headline">What that means when you visit</h2>
        <div className="mt-10">
          {PROMISES.map(({ title, text }) => (
            <div key={title} className="two-columns gap-y-3! border-t border-line py-8">
              <h3 className="text-3xl leading-tight font-semibold tracking-tight">{title}</h3>
              <p className="lead text-mute">{text}</p>
            </div>
          ))}
        </div>
      </section>
      {doctors.length > 0 && (
        <section className="section bg-foreground text-white">
          <h2 className="headline">The people behind it</h2>
          <ul className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <li key={doctor._id}>
                <Link href="/specialist" className="group flex flex-col gap-4">
                  <span className="relative aspect-4/5 overflow-hidden rounded-3xl bg-white/10">
                    {doctor.image && (
                      <Image
                        src={doctor.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                        className="object-cover object-[50%_20%] transition-[scale] duration-700 ease-out-quint group-hover:scale-103"
                      />
                    )}
                  </span>
                  <span>
                    <span className="subhead block">{doctor.name}</span>
                    <span className="text-mist">{doctor.role}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <BookingBanner above={doctors.length > 0 ? "bg-foreground" : undefined} />
    </>
  );
}
