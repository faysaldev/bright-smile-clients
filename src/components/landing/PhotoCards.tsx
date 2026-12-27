import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import mirror from "@/src/assets/photos/patient-mirror.webp";
import shade from "@/src/assets/photos/shade-match.webp";
import light from "@/src/assets/photos/whitening-light.webp";
import { Arrow, Eyebrow } from "@/src/components/site/icons";

const CARDS: { photo: StaticImageData; title: string; href: string; position: string }[] = [
  { photo: mirror, title: "You see what we see", href: "/about", position: "object-[40%_50%]" },
  { photo: shade, title: "Shades matched to you", href: "/services", position: "object-[55%_50%]" },
  { photo: light, title: "Whitening in one visit", href: "/services", position: "object-[72%_50%]" },
];

export default function PhotoCards() {
  return (
    <section className="section">
      <Eyebrow>About us</Eyebrow>
      <div className="flex flex-wrap items-start justify-between gap-x-18 gap-y-6">
        <h2 className="headline">
          Where every smile
          <br />
          begins with care
        </h2>
        <div className="max-w-120 space-y-6">
          <p className="text-lg">
            Most people put off the dentist because of the wait and the worry.
            We cut the first, and we talk you through the second.
          </p>
          <Link href="/about" className="site-button bg-foreground text-white">
            About us
            <Arrow />
          </Link>
        </div>
      </div>
      <ul className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-14">
        {CARDS.map(({ photo, title, href, position }) => (
          <li key={title}>
            <Link href={href} className="photo-card group aspect-4/3 md:aspect-9/10">
              <Image
                src={photo}
                alt=""
                fill
                sizes="(min-width: 768px) 32vw, 92vw"
                className={`photo-card-picture ${position}`}
              />
              <span className="photo-card-text">
                <span className="text-xl leading-tight text-balance lg:text-2xl">{title}</span>
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-foreground">
                  <span aria-hidden="true" className="plus scale-75 group-hover:rotate-90" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
