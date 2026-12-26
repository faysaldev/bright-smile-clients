"use client";

import Image from "next/image";
import teeth from "@/src/assets/teeth/teeth-hero.webp";
import BookLink from "@/src/components/site/BookLink";
import TeethScene from "./TeethScene";

const getLayout = ({ width, ratio }: { width: number; ratio: number }) =>
  width >= 1024
    ? { x: 0.265, y: -0.02, scale: Math.min(1.3, ratio * 0.66) }
    : { x: 0, y: 0.305, scale: Math.min(0.88, ratio * 1.75) };

export default function HomeHero() {
  return (
    <section className="relative min-h-200 overflow-hidden bg-accent text-white sm:min-h-220 lg:min-h-208">
      <TeethScene
        view="hero"
        getLayout={getLayout}
        fallback={
          <Image
            src={teeth}
            alt=""
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="absolute bottom-10 w-full lg:bottom-auto lg:top-28 lg:-right-[8%] lg:w-3/5"
          />
        }
      />
      <div className="page-top rise relative flex flex-col items-start gap-7 lg:pt-41">
        <h1 className="display">
          See the dentist,
          <br />
          not the
          <br />
          waiting room.
        </h1>
        <p className="lead max-w-105">
          Pick a time online, get your serial number, and follow the queue live
          from your phone.
        </p>
        <BookLink className="site-button bg-white text-accent">
          Book an appointment
        </BookLink>
      </div>
    </section>
  );
}
