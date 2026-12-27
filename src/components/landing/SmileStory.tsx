"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import teeth from "@/src/assets/teeth/teeth-hero.webp";
import BookLink from "@/src/components/site/BookLink";
import { useMediaQuery } from "@/src/hooks/useMediaQuery";
import { useScrollFrame } from "@/src/hooks/useScrollFrame";
import type { PublicService } from "@/src/lib/publicData";
import { getSummary, getTeethImage, getView } from "@/src/lib/treatments";
import TeethScene, { type CanvasSize, type TeethFrame } from "./TeethScene";

// Measured in screens of scrolling: the opening, then one for each treatment
const OPENING = 0.9;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const getTreatmentView = ({ slug, title }: PublicService) => getView(`${slug} ${title}`);

/** Where the teeth sit in the opening, and beside the treatment text. */
const getPlaces = ({ width, ratio }: CanvasSize) =>
  width >= 1024
    ? [
        { x: 0.24, y: 0.03, scale: Math.min(1.15, ratio * 0.62) },
        { x: 0.225, y: -0.04, scale: Math.min(0.84, ratio * 0.48) },
      ]
    : [
        { x: 0, y: 0.31, scale: Math.min(0.8, ratio * 1.42) },
        { x: 0, y: -0.2, scale: Math.min(0.62, ratio * 1.08) },
      ];

/**
 * The first part of the home page. Scrolling opens the page like a smile, then
 * takes the 3D teeth through one treatment after another.
 */
export default function SmileStory({ treatments }: { treatments: PublicService[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scene = useRef<TeethFrame & { open: number }>({ view: "hero", progress: 0, open: 0 });
  const [active, setActive] = useState(-1);
  // Reduced motion and low windows get the same content without the pinning
  const isStill = useMediaQuery(
    "(prefers-reduced-motion: reduce), (max-height: 539px), (max-width: 1023px) and (max-height: 599px)",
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

  if (isStill) return <StillStory treatments={treatments} />;

  return (
    <section
      ref={sectionRef}
      className="relative"
      style={{ height: `${(1 + (treatments.length && OPENING + 0.1 + treatments.length)) * 100}svh` }}
    >
      <div ref={stageRef} className="story-stage">
        <div className="story-deep" />
        <div className="story-band" />
        <div className="story-cream" />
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
        <div className="page-top story-hero" inert={active >= 0}>
          <HeroText />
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

function HeroText() {
  return (
    <>
      <h1 className="display-lg">
        Your smile,
        <br />
        your turn.
      </h1>
      <p className="lead max-w-105">
        Pick a time online, get your serial number, and follow the queue live
        from your phone.
      </p>
      <BookLink className="site-button bg-foreground text-white">Book an appointment</BookLink>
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

function StillStory({ treatments }: { treatments: PublicService[] }) {
  return (
    <>
      <section className="story-still">
        <div className="story-band" />
        <div className="story-cream" />
        <div className="page-top relative grid items-center gap-10 lg:min-h-200 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-7">
            <HeroText />
          </div>
          <Image src={teeth} alt="" priority sizes="(min-width: 1024px) 50vw, 90vw" className="w-full" />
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
