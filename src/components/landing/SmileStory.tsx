"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Rotate3D } from "lucide-react";
import SmileOrbit from "@/src/components/site/SmileOrbit";
import TreatmentIcon from "./TreatmentIcon";
import teeth from "@/src/assets/teeth/teeth-hero.webp";
import BookLink from "@/src/components/site/BookLink";
import { Arrow } from "@/src/components/site/icons";
import { useMediaQuery } from "@/src/hooks/useMediaQuery";
import { useScrollFrame } from "@/src/hooks/useScrollFrame";
import type { PublicService, PublicTestimonial } from "@/src/lib/publicData";
import { getSummary, getTeethImage, getView } from "@/src/lib/treatments";
import TeethScene, { type CanvasSize, loadScene, type TeethFrame } from "./TeethScene";

// Start with the download while React is still getting the page ready
if (
  typeof window !== "undefined" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  loadScene().catch(() => {}); // Tried again, and handled, in TeethScene
}

interface Props {
  treatments: PublicService[];
  stories: PublicTestimonial[];
}

// The intro uses a fraction of a treatment. Read the actual sticky travel
// so wheel, touch, keyboard, scrollbar and jump buttons share one timeline.
const OPENING = 0.4;
const stepSize = (height: number, stage: HTMLElement, count: number) =>
  (height - stage.clientHeight) / (OPENING + count);

const menuNames: Record<string, string> = {
  "teeth-whitening": "Teeth whitening",
  "dental-implants": "Dental implants",
  "invisalign-clear-aligners": "Clear aligners",
  "root-canal-therapy": "Root canal",
};
const menuName = (service: PublicService) => menuNames[service.slug] ?? service.title;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const getTreatmentView = ({ slug, title }: PublicService) => getView(`${slug} ${title}`);

/** Where the teeth sit in the opening, and beside the treatment text. */
const getPlaces = ({ width, ratio }: CanvasSize) => {
  if (width >= 1024) return [
    { x: 0.245, y: 0, scale: Math.min(0.87, ratio * 0.462) },
    { x: 0.225, y: -0.012, scale: Math.min(0.82, ratio * 0.422) },
  ];
  // Match the two-column layout on short landscape screens.
  if (width >= 568 && width / ratio < 640) return [
    { x: 0.245, y: 0.075, scale: Math.min(0.71, ratio * 0.423) },
    { x: 0.235, y: 0.025, scale: Math.min(0.62, ratio * 0.4) },
  ];
  return [
    { x: 0, y: 0.21, scale: Math.min(0.4, ratio * 0.88) },
    { x: 0, y: -0.208, scale: Math.min(0.35, ratio * 0.8) },
  ];
};

/**
 * The first part of the home page. Scrolling opens the panel behind the 3D teeth
 * until it fills the screen, then shows one treatment after another.
 */
export default function SmileStory({ treatments, stories }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLHeadingElement>(null);
  const smileRef = useRef<HTMLElement>(null);
  const scene = useRef<TeethFrame & { index: number }>({ index: -1, view: "hero", progress: 0 });
  const rotation = useRef(0);
  const drag = useRef({ x: 0, y: 0, angle: 0, moved: false });
  const [active, setActive] = useState(-1);
  const count = treatments.length;
  const travel = count ? OPENING + count : 0;
  // Reduced motion and very small windows get the same content without the pinning
  const isStill = useMediaQuery(
    "(prefers-reduced-motion: reduce), (width < 320px), (height < 320px), (width < 568px) and (height < 560px), (width >= 1024px) and (height < 540px)",
  );

  const onScroll = useCallback(
    (rect: DOMRect) => {
      const stage = stageRef.current;
      if (!stage) return;
      const size = stepSize(rect.height, stage, treatments.length);
      if (size <= 0) return;
      const offset = -rect.top / size;
      const place = offset - OPENING;
      const index = place < 0 ? -1 : Math.min(treatments.length - 1, Math.floor(place));
      const progress = index < 0 ? clamp(offset / OPENING) : clamp(place - index);
      const previous = scene.current;
      const title = progressRef.current;
      const smile = smileRef.current;
      if (!title || !smile) return;
      if (previous.progress === progress && previous.index === index && title.style.getPropertyValue("--progress")) return;

      const along = clamp((place - 0.5) / Math.max(1, treatments.length - 1));
      smile.style.setProperty("--along", along.toFixed(4));
      title.style.setProperty("--progress", progress.toFixed(4));
      scene.current = {
        index,
        view: index < 0 ? "hero" : getTreatmentView(treatments[index]),
        progress,
      };
      if (previous.index !== index) setActive(index);
    },
    [treatments],
  );
  useScrollFrame(sectionRef, onScroll, !isStill && treatments.length > 0);

  const getFrame = useCallback(() => ({
    ...scene.current,
    rotation: scene.current.index < 0 ? rotation.current * (1 - scene.current.progress) : 0,
  }), []);
  const getLayout = useCallback((size: CanvasSize) => {
    const [hero, treatment] = getPlaces(size);
    // Let the damped camera finish the move even when scrolling stops.
    return scene.current.index < 0 ? hero : treatment;
  }, []);

  const goTo = (index: number) => {
    if (index >= treatments.length) {
      document.getElementById("visit")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const rect = section.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const size = stepSize(rect.height, stage, treatments.length);
    window.scrollTo({
      top: top + (index < 0 ? 0 : OPENING + index + 0.5) * size,
      behavior: "smooth",
    });
  };

  if (isStill) return <StillStory treatments={treatments} stories={stories} />;

  return (
    <section
      aria-label="Dental care and treatments"
      ref={sectionRef}
      className="relative"
      style={{ height: `calc(100svh + ${travel} * clamp(280px, 52svh, 520px))` }}
    >
      <div ref={stageRef} className="story-stage" data-touring={active >= 0}>
        <div className="story-panel" />
        <SmileOrbit />
        <TeethScene
          scrollDriven
          getFrame={getFrame}
          getLayout={getLayout}
          fallback={
            <Image
              src={active < 0 ? teeth : getTeethImage(getTreatmentView(treatments[active]))}
              alt=""
              priority
              sizes="(min-width: 1024px) 39vw, 82vw"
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
              if (!e.isPrimary || e.button !== 0) return;
              drag.current = { x: e.clientX, y: e.clientY, angle: rotation.current, moved: false };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.isPrimary && e.currentTarget.hasPointerCapture(e.pointerId)) {
                const dx = e.clientX - drag.current.x;
                const dy = e.clientY - drag.current.y;
                if (!drag.current.moved && (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(dy))) return;
                drag.current.moved = true;
                const delta = dx / e.currentTarget.clientWidth;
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
              if (!e.detail || !drag.current.moved) {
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
            <h2 ref={progressRef} className="story-title">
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
          <nav ref={smileRef} aria-label="Treatments" className="story-smile" inert={active < 0}>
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
        <span className="mr-2 inline-block">{priceRange}</span> <span className="inline-block font-normal text-mist">{duration}</span>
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
              <li key={treatment._id} className="grid items-center gap-10 sm:grid-cols-2">
                <div className="flex flex-col items-start gap-5">
                  <TreatmentText treatment={treatment} />
                </div>
                <Image
                  src={getTeethImage(getTreatmentView(treatment))}
                  alt=""
                  sizes="(min-width: 640px) 45vw, 90vw"
                  className="max-h-[min(25rem,75svh)] w-full object-contain"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
