import type { Article } from "@/src/lib/adminTypes";

/** Asks for the same list everywhere, so it is only loaded once. */
export const ALL_ARTICLES = { includeHidden: true, limit: 100 };

export const TOPICS = [
  "Oral Health",
  "Orthodontics",
  "Cosmetic Dentistry",
  "General Checkup",
  "Patient Stories",
];

/** Articles saved before drafts existed have no status, and are published. */
export const isDraft = ({ status }: Article) => status === "Draft";

/** At 200 words a minute. */
export const getReadTime = (html: string) => {
  const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean);
  return `${Math.max(1, Math.ceil(words.length / 200))} min`;
};
