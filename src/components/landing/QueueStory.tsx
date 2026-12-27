"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import QueueTeeth, { type ToothState } from "@/src/components/site/QueueTeeth";
import { useScrollFrame } from "@/src/hooks/useScrollFrame";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";
import { numberWord } from "@/src/lib/utils";

const YOU = 5;
const TEETH = 6;

const getState = (serial: number, now: number): ToothState => {
  if (serial < now) return "done";
  if (serial === now) return "now";
  return serial === YOU ? "you" : "here";
};

/** Take over from the scroll preview as soon as a visitor steps through it. */
export default function QueueStory() {
  const ref = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(1);
  const [manual, setManual] = useState(false);
  const reduced = useReducedMotion();
  const onScroll = useCallback((rect: DOMRect) => {
    const height = window.innerHeight;
    const progress = (height * 0.88 - rect.top) / (height * 0.65);
    setNow(Math.min(YOU - 1, Math.max(1, 1 + Math.floor(progress * 3))));
  }, []);
  useScrollFrame(ref, onScroll, !manual && !reduced);

  const ahead = YOU - now;
  return (
    <div ref={ref} className="queue-demo panel relative overflow-hidden bg-foreground p-5 text-white sm:p-10 lg:p-[3.2vw]">
      <div className="flex items-center justify-between gap-4 border-b border-white/20 pb-6">
        <p className="flex items-center gap-2 text-sm"><span className="size-2 rounded-full bg-seafoam" />Example queue</p>
        <p className="text-sm">Your number <strong className="ml-1 text-lg text-seafoam">05</strong></p>
      </div>
      <p className="mb-2 mt-10 text-mist">Now serving</p>
      <p className="text-7xl font-medium tracking-tighter tabular-nums sm:text-8xl" aria-hidden="true">0{now}</p>
      <QueueTeeth label="An example queue" className="my-8 h-[calc(var(--tooth)*1.92)]"
        teeth={Array.from({ length: TEETH }, (_, index) => ({
          serial: index + 1, state: getState(index + 1, now),
        }))} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg font-medium tracking-tight sm:text-xl" aria-live={manual ? "polite" : "off"}>
          {ahead === 0 ? "It’s your turn" : ahead === 1 ? "You’re next" : `${numberWord(ahead)} ahead of you`}
        </p>
        <button type="button" className="site-button site-button-sm cursor-pointer bg-seafoam text-foreground"
          onClick={() => { setManual(true); setNow(now === YOU ? 1 : now + 1); }}>
          {ahead === 0 ? <>Replay <RotateCcw size={16} /></> : <>Call next <ArrowRight size={16} /></>}
        </button>
      </div>
    </div>
  );
}
