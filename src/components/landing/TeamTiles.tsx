import Image from "next/image";
import Link from "next/link";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import type { PublicDoctor } from "@/src/lib/publicData";
import BookLink from "@/src/components/site/BookLink";
import { ArrowUpRight } from "lucide-react";

const SHOWN = 3;

export default function TeamTiles({ doctors }: { doctors: PublicDoctor[] }) {
  return (
    <section className="section">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Eyebrow>Our team</Eyebrow>
          <h2 className="headline">
            The dentists who
            <br />
            look after you
          </h2>
        </div>
        <Link href="/specialist" className="site-button bg-foreground text-white">
          All specialists
          <Arrow />
        </Link>
      </div>
      <ul className="mt-10 grid gap-6 md:grid-cols-3 lg:mt-14">
        {doctors.slice(0, SHOWN).map(({ _id, name, role, image }) => (
          <li key={_id}>
            <BookLink doctorId={_id} className="photo-card group aspect-4/5 bg-foreground lg:aspect-[.93]">
              {image && (
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 31vw, (min-width: 640px) 45vw, 92vw"
                  className="photo-card-picture object-[50%_20%]"
                />
              )}
              <span className="photo-card-text">
                <span>
                  <span className="block text-xl tracking-tight">{name}</span>
                  <span className="block text-sm">{role}</span>
                </span>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-foreground transition-colors group-hover:bg-seafoam">
                  <ArrowUpRight size={21} aria-hidden="true" />
                  <span className="sr-only">Book with {name}</span>
                </span>
              </span>
            </BookLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
