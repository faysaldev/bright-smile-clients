import Image from "next/image";
import Link from "next/link";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import type { PublicDoctor } from "@/src/lib/publicData";
import { countOf } from "@/src/lib/utils";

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
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
        <li className="panel flex min-h-72 flex-col justify-between gap-8 bg-seafoam p-6">
          <p className="text-3xl leading-tight tracking-tight">
            {countOf(doctors.length, "dentist")}. You choose who you see.
          </p>
          <p>Every free time in the booking belongs to one dentist, so you know who is waiting for you.</p>
        </li>
        {doctors.slice(0, SHOWN).map(({ _id, name, role, image }) => (
          <li key={_id}>
            <Link href="/specialist" className="photo-card group aspect-4/5 bg-foreground lg:aspect-3/4">
              {image && (
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 92vw"
                  className="photo-card-picture object-[50%_20%]"
                />
              )}
              <span className="photo-card-text">
                <span>
                  <span className="block text-xl tracking-tight">{name}</span>
                  <span className="block text-sm">{role}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
