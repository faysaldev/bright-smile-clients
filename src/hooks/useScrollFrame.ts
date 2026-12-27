import { type RefObject, useEffect } from "react";

/**
 * Calls `onFrame` with the element's place on the screen, once at the start
 * and then at most once a frame while the page scrolls or changes size.
 */
export const useScrollFrame = (
  ref: RefObject<HTMLElement | null>,
  onFrame: (rect: DOMRect) => void,
  isOn = true,
) => {
  useEffect(() => {
    const element = ref.current;
    if (!element || !isOn) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      onFrame(element.getBoundingClientRect());
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, onFrame, isOn]);
};
