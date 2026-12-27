"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Rotate3D } from "lucide-react";
import TreatmentIcon from "./TreatmentIcon";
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
const OPENING = 0.6;

const menuNames: Record<string, string> = {
  "teeth-whitening": "Teeth whitening",
  "dental-implants": "Dental implants",
  "invisalign-clear-aligners": "Clear aligners",
  "root-canal-therapy": "Root canal",
};
const menuName = (service: PublicService) => menuNames[service.slug] ?? service.title;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const getTreatmentView = ({ slug, title }: PublicService) => getView(`${slug} ${title}`);

/** Where the teeth sit in the opening, and beside the treatment text. */
const getPlaces = ({ width, ratio }: CanvasSize) =>
  width >= 1024
    ? [
        { x: 0.245, y: 0, scale: Math.min(0.87, ratio * 0.462) },
        { x: 0.225, y: -0.012, scale: Math.min(0.82, ratio * 0.422) },
      ]
    : [
        { x: 0.025, y: 0.202, scale: Math.min(0.43, ratio * 0.89) },
        { x: 0, y: -0.219, scale: Math.min(0.355, ratio * 0.82) },
      ];

/**
 * The first part of the home page. Scrolling opens the panel behind the 3D teeth
 * until it fills the screen, then shows one treatment after another.
 */
export default function SmileStory({ treatments, stories }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scene = useRef<TeethFrame & { open: number }>({ view: "hero", progress: 0, open: 0 });
  const rotation = useRef(0);
  const drag = useRef({ x: 0, angle: 0 });
  const [active, setActive] = useState(-1);
  const count = treatments.length;
  const screens = count ? 1 + OPENING + count + 0.1 : 1;
  // Reduced motion and very small windows get the same content without the pinning
  const isStill = useMediaQuery(
    "(prefers-reduced-motion: reduce), (max-height: 539px), (max-width: 1023px) and (max-height: 639px), (max-width: 359px)",
  );

  const onScroll = useCallback(
    (rect: DOMRect) => {
      const stage = stageRef.current;
      if (!stage?.clientHeight) return;
      const offset = -rect.top / stage.clientHeight;
      const open = clamp(offset / OPENING);
      const place = offset - OPENING;
      const index =
        open < 0.56 ? -1 : Math.min(treatments.length - 1, Math.max(0, Math.floor(place)));

      stage.style.setProperty("--open", open.toFixed(4));
      // The dot rides along the smile from the first treatment to the last
      const along = clamp((place - 0.55) / Math.max(1, treatments.length - 1));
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

  const getFrame = useCallback(() => ({
    ...scene.current,
    rotation: rotation.current * (1 - scene.current.open),
  }), []);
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
    if (index >= treatments.length) {
      document.getElementById("visit")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + (index < 0 ? 0 : OPENING + index + 0.55) * stage.clientHeight,
      behavior: "smooth",
    });
  };

  if (isStill) return <StillStory treatments={treatments} stories={stories} />;

  return (
    <section
      aria-label="Dental care and treatments"
      ref={sectionRef}
      className="relative"
      style={{ height: `${screens * 100}svh` }}
    >
      <div ref={stageRef} className="story-stage">
        <div className="story-panel" />
        <div className="story-orbit" aria-hidden="true">
          <svg viewBox="0 0 600 520" fill="none">
            <ellipse cx="300" cy="260" rx="293" ry="202" transform="rotate(-23 300 260)" />
            <ellipse cx="300" cy="260" rx="272" ry="249" strokeDasharray="2 8" />
            <circle cx="51" cy="396" r="6" />
            <circle cx="538" cy="112" r="5" />
            <path d="M103 49q1 25 24 26-23 1-24 26-2-25-25-26 23-1 25-26Zm36-19q1 14 13 15-12 1-13 15-1-14-13-15 12-1 13-15ZM509 385q1 19 19 20-18 1-19 20-1-19-19-20 18-1 19-20Z" />
          </svg>
        </div>
        <TeethScene
          scrollDriven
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
        <div className="story-hero" inert={active >= 0}>
          <HeroText stories={stories} />
          <button
            type="button"
            className="story-drag"
            aria-label="Rotate the 3D teeth. Drag sideways or use the left and right arrow keys."
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, angle: rotation.current };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                const delta = (e.clientX - drag.current.x) / e.currentTarget.clientWidth;
                rotation.current = Math.max(-1.8, Math.min(1.1, drag.current.angle + delta * 3));
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                rotation.current = Math.max(-1.8, Math.min(1.1, rotation.current + (e.key === "ArrowLeft" ? -0.35 : 0.35)));
              }
            }}
            onClick={(e) => {
              if (!e.detail || Math.abs(e.clientX - drag.current.x) < 4) {
                rotation.current = rotation.current < -0.5 ? 0 : -1.05;
              }
            }}
          >
            <span><Rotate3D size={19} /> Drag to rotate</span>
          </button>
          {treatments.length > 0 && (
            <nav aria-label="Explore treatments" className="story-index">
              <button type="button" onClick={() => goTo(0)} className="story-scroll">
                <ArrowDown size={18} /> Scroll to explore
              </button>
              {treatments.map((item, index) => (
                <button type="button" className="story-jump" key={item._id} onClick={() => goTo(index)}>
                  <TreatmentIcon view={getTreatmentView(item)} />
                  {menuName(item)}
                </button>
              ))}
            </nav>
          )}
        </div>
        {treatments.length > 0 && (
          <div className="gutter story-treatments" inert={active < 0}>
            <h2 className="story-title">
              <span>Our treatments</span>
              {String(Math.max(1, active + 1)).padStart(2, "0")} / {String(treatments.length).padStart(2, "0")}
            </h2>
            <ul className="grid" aria-label="Treatment demonstrations">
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
            <div className="story-controls">
              <button type="button" aria-label={active === 0 ? "Back to introduction" : "Previous treatment"} onClick={() => goTo(active - 1)}><ArrowLeft size={20} /></button>
              <button type="button" aria-label={active === treatments.length - 1 ? "Continue to clinic information" : "Next treatment"} onClick={() => goTo(active + 1)}><ArrowRight size={20} /></button>
              <button type="button" onClick={() => goTo(treatments.length)}>Skip tour</button>
            </div>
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
    <div className="story-copy">
      <h1 className="story-headline">
        <span><span>Your smile,</span></span>{" "}
        <span><span>your turn.</span></span>
        <svg aria-hidden="true" viewBox="0 0 256 30" fill="none">
          <path d="M3 5C73 27 168 39 250 3" pathLength="1" />
        </svg>
      </h1>
      <p className="story-intro">
        Choose your dentist, book a time, and track your place in line from your phone.
      </p>
      <div className="story-actions">
        <BookLink className="site-button bg-accent text-white">
          Book an appointment <ArrowUpRight size={19} />
        </BookLink>
        <Link href="/services" className="site-button border border-foreground/25 hover:bg-white">
          Our services
        </Link>
      </div>
      {faces.length > 0 && (
        <a href="#stories" className="story-patients">
          <span aria-hidden="true" className="flex">
            {faces.map(({ _id, avatar }) => (
              <Image key={_id} src={avatar!} alt="" width={88} height={88}
                className="-ml-3 size-11 rounded-full border-3 border-white object-cover first:ml-0" />
            ))}
          </span>
          Patient stories <Arrow />
        </a>
      )}
    </div>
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
          <h2 className="headline">Explore our treatments</h2>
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
