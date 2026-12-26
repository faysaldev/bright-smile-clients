import { type RefObject, useEffect, useState } from "react";

/** Becomes true once, when the element first enters the screen. */
export const useInView = (ref: RefObject<Element | null>, amount = 0.3) => {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsInView(true);
        observer.disconnect();
      },
      { threshold: amount },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, amount]);

  return isInView;
};
