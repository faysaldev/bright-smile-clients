import type { MedicalTest, Medicine } from "@/src/lib/careTypes";

type Item = Medicine | MedicalTest;

export const isMedicine = (item: Item): item is Medicine => "generic" in item;

/** What the filter of a list goes by. */
export const getGroup = (item: Item) => (isMedicine(item) ? item.category : item.group);

/** The different values of a list, in alphabetical order. */
export const getValues = <T,>(items: T[], getValue: (item: T) => string) =>
  [...new Set(items.map(getValue))].filter(Boolean).sort((a, b) => a.localeCompare(b));

// Kept for as long as the item itself, so typing never waits
const texts = new WeakMap<Item, string>();

const getSearchText = (item: Item) => {
  const known = texts.get(item);
  if (known) return known;
  const text = (
    isMedicine(item)
      ? [item.name, item.strength, item.generic, item.form, item.manufacturer, item.category, item.addedBy]
      : [item.name, item.group, item.category, item.purpose]
  )
    .join(" ")
    .toLowerCase();
  // "500mg" also finds "500 mg"
  const all = `${text} ${text.replace(/\s+/g, "")}`;
  texts.set(item, all);
  return all;
};

export const getWords = (search: string) =>
  search.toLowerCase().split(/\s+/).filter(Boolean);

const getRank = (item: Item, start: string) => {
  if (item.name.toLowerCase().startsWith(start)) return 0;
  if (isMedicine(item) && item.generic.toLowerCase().startsWith(start)) return 1;
  return item.name.toLowerCase().includes(start) ? 2 : 3;
};

/**
 * Items with every word of the search. Names that begin with it come first,
 * then the ones with the highest priority.
 */
export const searchList = <T extends Item>(items: T[], search: string): T[] => {
  const words = getWords(search);
  const found = words.length
    ? items.filter((item) => {
        const text = getSearchText(item);
        return words.every((word) => text.includes(word));
      })
    : items;
  const ranks = new Map(found.map((item) => [item, words.length ? getRank(item, words[0]) : 0]));
  return [...found].sort(
    (a, b) =>
      ranks.get(a)! - ranks.get(b)! ||
      // An item without a priority comes last
      (a.priority || "~").localeCompare(b.priority || "~"),
  );
};
