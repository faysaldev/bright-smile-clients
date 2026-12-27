import { useEffect, useState } from "react";

/** The value once it stops changing, so a search is not sent for every letter. */
export const useDelayed = <T,>(value: T, delay = 250) => {
  const [delayed, setDelayed] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDelayed(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return delayed;
};
