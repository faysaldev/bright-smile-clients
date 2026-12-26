import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const NUMBER_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
];

/** "Three" or "12": a number that starts a heading. */
export const numberWord = (count: number) => {
  const word = NUMBER_WORDS[count] ?? String(count);
  return word[0].toUpperCase() + word.slice(1);
};

/** "Three dentists" or "One dentist". */
export const countOf = (count: number, noun: string) =>
  `${numberWord(count)} ${noun}${count === 1 ? "" : "s"}`;
