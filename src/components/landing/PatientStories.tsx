import Image from "next/image";
import { Eyebrow } from "@/src/components/site/icons";
import type { PublicTestimonial } from "@/src/lib/publicData";
import { getSummary } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";

const SHOWN = 3;
// Two rows of the twelve columns, so words and faces take turns
const WORDS = ["lg:col-span-5", "lg:order-3 lg:col-span-4", "lg:order-5 lg:col-span-5"];
const FACES = ["lg:order-2 lg:col-span-3", "lg:order-4 lg:col-span-4", "lg:order-6 lg:col-span-3"];

export default function PatientStories({ stories }: { stories: PublicTestimonial[] }) {
  return (
    <section id="stories" className="section scroll-mt-10">
      <Eyebrow className="justify-center">Patient stories</Eyebrow>
      <h2 className="headline text-center">What patients say</h2>
      <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:mt-14 lg:grid-cols-12">
        {stories.slice(0, SHOWN).map(({ _id, name, role, text, avatar }, index) => (
          <li key={_id} className="contents">
            <figure
              className={cn(
                "panel flex flex-col justify-between gap-8 p-6 sm:p-7",
                index === 1 ? "bg-seafoam" : "bg-pale",
                avatar ? WORDS[index] : "md:col-span-2 lg:col-span-12",
              )}
            >
              <blockquote>
                <svg viewBox="0 0 32 24" fill="var(--color-lagoon)" aria-hidden="true" className="mb-5 h-5 w-7">
                  <path d="M0 24V13C0 5 4 1 12 0v5C8 6 7 8 7 11h5v13H0Zm18 0V13C18 5 22 1 30 0v5c-4 1-5 3-5 6h5v13H18Z" />
                </svg>
                <p className="text-xl leading-snug text-pretty">{getSummary(text)}</p>
              </blockquote>
              <figcaption>
                <span className="block font-medium">{name}</span>
                <span className={cn("text-sm", index !== 1 && "text-mute")}>{role}</span>
              </figcaption>
            </figure>
            {avatar && (
              <div className={cn("panel relative min-h-75 overflow-hidden", FACES[index])}>
                <Image
                  src={avatar}
                  alt={name}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 45vw, 92vw"
                  className="object-cover object-[60%_20%]"
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
