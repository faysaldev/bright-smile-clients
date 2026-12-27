"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import patient from "@/src/assets/photos/patient-smile.webp";
import teeth from "@/src/assets/teeth/teeth-hero.webp";
import BookLink from "@/src/components/site/BookLink";
import { Arrow } from "@/src/components/site/icons";
import { useMediaQuery } from "@/src/hooks/useMediaQuery";
import { useScrollFrame } from "@/src/hooks/useScrollFrame";
import type { PublicService, PublicTestimonial } from "@/src/lib/publicData";
import { getSummary, getTeethImage, getView } from "@/src/lib/treatments";
import TeethScene, { type CanvasSize, type TeethFrame } from "./TeethScene";

interface Props {
  treatments: PublicService[];
  stories: PublicTestimonial[];
}

// Measured in screens of scrolling: the opening, then one for each treatment
const OPENING = 0.9;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const getTreatmentView = ({ slug, title }: PublicService) => getView(`${slug} ${title}`);

/** Where the teeth sit in the opening, and beside the treatment text. */
const getPlaces = ({ width, ratio }: CanvasSize) =>
  width >= 1024
    ? [
        { x: 0.3, y: 0.02, scale: Math.min(0.8, ratio * 0.385) },
        { x: 0.225, y: -0.04, scale: Math.min(0.84, ratio * 0.48) },
      ]
    : [
        { x: 0, y: 0.27, scale: Math.min(0.62, ratio * 1.12) },
        { x: 0, y: -0.21, scale: Math.min(0.62, ratio * 1) },
      ];

/**
 * The first part of the home page. Scrolling opens the panel behind the 3D teeth
 * until it fills the screen, then shows one treatment after another.
 */
export default function SmileStory({ treatments, stories }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scene = useRef<TeethFrame & { open: number }>({ view: "hero", progress: 0, open: 0 });
  const [active, setActive] = useState(-1);
  // Reduced motion and very small windows get the same content without the pinning
  const isStill = useMediaQuery(
    "(prefers-reduced-motion: reduce), (max-height: 539px), (max-width: 1023px) and (max-height: 639px), (max-width: 359px)",
  );

  const onScroll = useCallback(
    (rect: DOMRect) => {
      const stage = stageRef.current!;
      const screens = -rect.top / stage.clientHeight;
      const open = clamp(screens / OPENING);
      const place = screens - OPENING;
      const index =
        open < 0.8 ? -1 : Math.min(treatments.length - 1, Math.max(0, Math.floor(place)));

      stage.style.setProperty("--open", open.toFixed(4));
      // The dot rides along the smile from the first treatment to the last
      const along = clamp((place - 0.4) / Math.max(1, treatments.length - 1));
      stage.style.setProperty("--along", along.toFixed(4));
      scene.current = {
        open,
        view: index < 0 ? "hero" : getTreatmentView(treatments[index]),
        progress: index < 0 ? open : clamp((place - index) / 0.85),
      };
      setActive(index);
    },
    [treatments],
  );
  useScrollFrame(sectionRef, onScroll, !isStill && treatments.length > 0);

  const getFrame = useCallback(() => scene.current, []);
  const getLayout = useCallback((size: CanvasSize) => {
    const [hero, treatment] = getPlaces(size);
    const { open } = scene.current;
    return {
      x: mix(hero.x, treatment.x, open),
      y: mix(hero.y, treatment.y, open),
      scale: mix(hero.scale, treatment.scale, open),
    };
  }, []);

  const goTo = (index: number) => {
    const section = sectionRef.current!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + (OPENING + index + 0.6) * stageRef.current!.clientHeight,
      behavior: "smooth",
    });
  };

  if (isStill) return <StillStory treatments={treatments} stories={stories} />;

  return (
    <section
      ref={sectionRef}
      className="relative"
      style={{ height: `${(1 + (treatments.length && OPENING + 0.1 + treatments.length)) * 100}svh` }}
    >
      <div ref={stageRef} className="story-stage">
        <div className="story-panel">
          <div className="story-deep" />
        </div>
        <TeethScene
          getFrame={getFrame}
          getLayout={getLayout}
          fallback={
            <Image
              src={active < 0 ? teeth : getTeethImage(getTreatmentView(treatments[active]))}
              alt=""
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="story-picture"
            />
          }
        />
        <div className="rise story-hero" inert={active >= 0}>
          <HeroText stories={stories} />
          {treatments.length > 0 && (
            <p className="story-hint">
              <span className="text-4xl tracking-tight">{treatments.length}</span>
              treatments, shown on these teeth as you scroll
            </p>
          )}
        </div>
        {treatments.length > 0 && (
          <div className="gutter story-treatments" inert={active < 0}>
            <h2 className="story-title">Watch what we do before we do it</h2>
            <ul className="grid">
              {treatments.map((treatment, index) => (
                <li
                  key={treatment._id}
                  inert={index !== active}
                  data-state={index === active ? "active" : index < active ? "before" : "after"}
                  className="story-treatment"
                >
                  <TreatmentText treatment={treatment} />
                </li>
              ))}
            </ul>
          </div>
        )}
        {treatments.length > 1 && (
          <nav aria-label="Treatments" className="story-smile" inert={active < 0}>
            <svg viewBox="0 0 1000 120" fill="none" aria-hidden="true">
              <path d="M20 14Q500 200 980 14" />
              <path d="M20 14Q500 200 980 14" pathLength={1} className="story-smile-done" />
            </svg>
            <span aria-hidden="true" className="story-cue" />
            {treatments.map(({ _id, title }, index) => (
              <button
                key={_id}
                type="button"
                aria-label={`Show ${title}`}
                aria-current={index === active ? "step" : undefined}
                onClick={() => goTo(index)}
                style={{ "--at": index / (treatments.length - 1) } as React.CSSProperties}
                className="story-stop"
              />
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}

function HeroText({ stories }: Pick<Props, "stories">) {
  const faces = stories.filter(({ avatar }) => avatar).slice(0, 4);
  return (
    <>
      <h1 className="display-lg story-headline">
        Your smile,
        <br />
        your turn.
      </h1>
      <div className="story-photo">
        <Image
          src={patient}
          alt="A patient with braces smiling during a checkup"
          priority
          sizes="(min-width: 1024px) 32vw, 90vw"
          className="size-full object-cover object-[60%_40%]"
        />
      </div>
      <div className="story-intro">
        <p className="max-w-85 text-lg">
          Pick a time online, get your serial number, and follow the queue live
          from your phone.
        </p>
        {faces.length > 0 && (
          <div className="mt-5 hidden items-center gap-3 lg:flex">
            <span aria-hidden="true" className="flex">
              {faces.map(({ _id, avatar }) => (
                <Image
                  key={_id}
                  src={avatar!}
                  alt=""
                  width={88}
                  height={88}
                  className="-ml-3 size-11 rounded-full border-3 border-background object-cover first:ml-0"
                />
              ))}
            </span>
            <a href="#stories" className="text-sm font-medium underline underline-offset-4">
              Read patient stories
            </a>
          </div>
        )}
      </div>
      <div className="story-actions">
        <p className="headline-sm mb-5 hidden lg:block">
          Come in when
          <br />
          it is your turn
        </p>
        <div className="flex flex-wrap gap-2">
          <BookLink className="site-button bg-foreground text-white">
            Book an appointment
            <Arrow />
          </BookLink>
          <Link href="/services" className="site-button border border-foreground/30 max-sm:hidden">
            View our services
          </Link>
        </div>
      </div>
    </>
  );
}

function TreatmentText({ treatment }: { treatment: PublicService }) {
  const { _id, slug, title, description, priceRange, duration } = treatment;
  return (
    <>
      <h3 className="display">{title}</h3>
      <p className="story-summary max-w-110 sm:text-lg">{getSummary(description)}</p>
      <p className="lead font-semibold">
        {priceRange} <span className="ml-2 inline-block font-normal text-mist">{duration}</span>
      </p>
      <div className="flex flex-wrap gap-3">
        <BookLink serviceId={_id} className="site-button bg-seafoam text-foreground">
          Book this treatment
          <Arrow />
        </BookLink>
        <Link
          href={`/services/${slug}`}
          aria-label={`Read more about ${title}`}
          className="site-button bg-white/14"
        >
          Read more
        </Link>
      </div>
    </>
  );
}

function StillStory({ treatments, stories }: Props) {
  return (
    <>
      <section className="story-still">
        <HeroText stories={stories} />
        <div className="story-still-teeth">
          <Image src={teeth} alt="" priority sizes="(min-width: 1024px) 32vw, 90vw" className="w-full" />
        </div>
      </section>
      {treatments.length > 0 && (
        <section className="section bg-foreground text-white">
          <h2 className="headline">Watch what we do before we do it</h2>
          <ul className="mt-12 space-y-16">
            {treatments.map((treatment) => (
              <li key={treatment._id} className="grid items-center gap-10 lg:grid-cols-2">
                <div className="flex flex-col items-start gap-5">
                  <TreatmentText treatment={treatment} />
                </div>
                <Image
                  src={getTeethImage(getTreatmentView(treatment))}
                  alt=""
                  sizes="(min-width: 1024px) 45vw, 90vw"
                  className="max-h-100 w-full object-contain"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
