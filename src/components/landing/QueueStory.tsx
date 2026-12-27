"use client";

import { useCallback, useRef, useState } from "react";
import QueueTeeth, { type ToothState } from "@/src/components/site/QueueTeeth";
import { useScrollFrame } from "@/src/hooks/useScrollFrame";
import { numberWord } from "@/src/lib/utils";

const YOU = 5;
const TEETH = 6;

const getState = (serial: number, now: number): ToothState => {
  if (serial < now) return "done";
  if (serial === now) return "now";
  return serial === YOU ? "you" : "here";
};

/** An example queue that moves up as the page scrolls, until it is your turn. */
export default function QueueStory() {
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(1);

  const onScroll = useCallback((rect: DOMRect) => {
    // From the row entering near the bottom to the row in the upper middle
    const height = window.innerHeight;
    const progress = (height * 0.88 - rect.top) / (height * 0.5);
    setNow(Math.min(YOU, Math.max(1, 1 + Math.floor(progress * YOU))));
  }, []);
  useScrollFrame(ref, onScroll);

  const ahead = YOU - now;

  return (
    <div ref={ref} className="w-full">
      <QueueTeeth
        label="An example queue"
        className="h-[calc(var(--tooth)*1.9)] [--tooth:4.25rem]"
        teeth={Array.from({ length: TEETH }, (_, index) => ({
          serial: index + 1,
          state: getState(index + 1, now),
        }))}
      />
      <p className="mt-3 text-xl tracking-tight">
        {ahead === 0 ? "It is your turn" : ahead === 1 ? "You are next" : `${numberWord(ahead)} ahead of you`}
      </p>
    </div>
  );
}
