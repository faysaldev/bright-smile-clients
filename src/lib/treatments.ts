import type { StaticImageData } from "next/image";
import aligners from "@/src/assets/teeth/teeth-aligners.webp";
import implant from "@/src/assets/teeth/teeth-implant.webp";
import root from "@/src/assets/teeth/teeth-root.webp";
import side from "@/src/assets/teeth/teeth-side.webp";
import stained from "@/src/assets/teeth/teeth-stained.webp";
import type { SmileView } from "@/src/components/landing/smileScene";
import type { PublicService } from "@/src/lib/publicData";

type TreatmentView = Exclude<SmileView, "hero">;

// In the order they are shown. Other treatments get the general picture.
const VIEWS: [TreatmentView, RegExp][] = [
  ["whitening", /whiten|bleach/i],
  ["aligners", /align|ortho|brace|invisalign/i],
  ["implant", /implant/i],
  ["rootCanal", /root|endodont/i],
];

const IMAGES: Record<TreatmentView, StaticImageData> = {
  whitening: stained,
  aligners,
  implant,
  rootCanal: root,
  general: side,
};

const findView = (text: string) =>
  VIEWS.findIndex(([, pattern]) => pattern.test(text));

/** The 3D view that shows this treatment, or article topic. */
export const getView = (text: string): TreatmentView =>
  VIEWS[findView(text)]?.[0] ?? "general";

export const getTeethImage = (text: string) => IMAGES[getView(text)];

/** Treatments with their own 3D view come first. */
export const sortTreatments = (services: PublicService[]) => {
  const order = ({ slug, title }: PublicService) => {
    const index = findView(`${slug} ${title}`);
    return index === -1 ? VIEWS.length : index;
  };
  return [...services].sort((a, b) => order(a) - order(b));
};

/** The first sentences, up to about two lines. */
export const getSummary = (text: string) => {
  const sentences = text.split(/(?<=(?<!\b(?:Dr|Mr|Mrs|Ms))[.!?])\s*(?=[A-Z])/);
  let summary = sentences[0];
  for (const sentence of sentences.slice(1)) {
    if (summary.length + sentence.length > 170) break;
    summary += ` ${sentence}`;
  }
  return summary;
};
