"use client";

import { useCallback, useRef, useState } from "react";
import QueueTeeth, { type ToothState } from "@/src/components/site/QueueTeeth";
import { useScrollFrame } from "@/src/hooks/useScrollFrame";
import { numberWord } from "@/src/lib/utils";

const FIRST = 2;
const YOU = 6;
const TEETH = 12;

const getState = (serial: number, now: number): ToothState => {
  if (serial < now) return "done";
  if (serial === now) return "now";
  if (serial === YOU) return "you";
  return serial <= now + 3 ? "here" : "away";
};

/** An example queue that moves up as the page scrolls, until it is your turn. */
export default function QueueStory() {
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(FIRST);

  const onScroll = useCallback((rect: DOMRect) => {
    // From the row entering near the bottom to the row in the upper middle
    const height = window.innerHeight;
    const progress = (height * 0.86 - rect.top) / (height * 0.56);
    const step = Math.floor(progress * (YOU - FIRST + 1));
    setNow(FIRST + Math.min(YOU - FIRST, Math.max(0, step)));
  }, []);
  useScrollFrame(ref, onScroll);

  const ahead = YOU - now;

  return (
    <div ref={ref} className="mt-14">
      <QueueTeeth
        label="An example queue"
        className="h-[calc(var(--tooth)*1.9)]"
        teeth={Array.from({ length: TEETH }, (_, index) => ({
          serial: index + 1,
          state: getState(index + 1, now),
          className: index >= 8 ? "max-md:hidden" : undefined,
        }))}
      />
      <p key={ahead} className="rise headline-sm mt-3">
        {ahead === 0
          ? "Number 6, it is your turn."
          : `You are number 6. ${ahead === 1 ? "You are next." : `${numberWord(ahead)} ahead of you.`}`}
      </p>
    </div>
  );
}
