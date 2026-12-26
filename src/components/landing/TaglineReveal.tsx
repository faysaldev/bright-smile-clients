"use client";

import { useEffect, useRef } from "react";

const TEXT =
  "Most people put off the dentist because of the wait and the worry. We cut the first, and we talk you through the second.";

export default function TaglineReveal() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const text = ref.current!;
    const words = [...text.children] as HTMLElement[];
    // Each word lights up as the text rises through the lower part of the screen
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = text.getBoundingClientRect();
      const start = window.innerHeight * 0.85;
      const end = window.innerHeight * 0.4;
      const progress = (start - rect.top) / (start - end + rect.height * 0.5);
      words.forEach((word, index) => {
        if (progress > (index + 0.5) / words.length) word.dataset.lit = "true";
      });
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="bg-secondary px-6 lg:px-16 py-24 lg:py-40">
      <p ref={ref} className="tagline heading-2 max-w-5xl text-pretty">
        {TEXT.split(" ").map((word, index) => (
          <span key={index}>{word} </span>
        ))}
      </p>
    </section>
  );
}
