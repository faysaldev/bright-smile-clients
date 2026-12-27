import { useLayoutEffect, useRef } from "react";

const easing = "cubic-bezier(.22, 1, .36, 1)";

/** Ease changes in the summary and step height. Only the form slides. */
export default function BookingTransition({ step, children }: {
  step?: number;
  children: React.ReactNode;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const previous = useRef(step);

  useLayoutEffect(() => {
    const panel = wrapper.current;
    const body = content.current;
    if (!panel || !body) return;

    // Observe the natural content size separately from the animated height.
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let height = body.offsetHeight;
    let width = body.offsetWidth;
    let resize: Animation | undefined;
    const observer = new ResizeObserver(() => {
      const next = body.offsetHeight;
      const sameWidth = width === body.offsetWidth;
      width = body.offsetWidth;
      if (height === next && sameWidth) return;
      const from = resize?.playState === "running" ? panel.offsetHeight : height;
      resize?.cancel();
      if (sameWidth && !reduced.matches && !body.querySelector("textarea:focus")) {
        resize = panel.animate(
          [{ height: from + "px" }, { height: next + "px" }],
          { duration: 300, easing },
        );
      }
      height = next;
    });
    observer.observe(body);
    return () => {
      observer.disconnect();
      resize?.cancel();
    };
  }, []);

  useLayoutEffect(() => {
    const body = content.current;
    if (!body || step === undefined) return;
    const backwards = step < (previous.current ?? step);
    previous.current = step;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const entrance = body.animate(
      [{ opacity: 0, transform: `translateX(${backwards ? -18 : 18}px)` }, { opacity: 1, transform: "none" }],
      { duration: 320, easing },
    );
    return () => entrance.cancel();
  }, [step]);

  return (
    <div ref={wrapper} className="booking-transition">
      <div ref={content}>{children}</div>
    </div>
  );
}
