import type {
  Dose,
  DraftMedicine,
  Medicine,
  MedicineLabel,
  NextVisit,
} from "@/src/lib/careTypes";

export const TIMES = ["Morning", "Noon", "Night"] as const;
const TIME_WORDS = ["in the morning", "at noon", "at night"];

type FormKind =
  | "Tablet"
  | "Capsule"
  | "Liquid"
  | "Mouthwash"
  | "Gel"
  | "Drops"
  | "Spray"
  | "Inhaler"
  | "Injection"
  | "Suppository"
  | "Powder"
  | "Other";

// The first match counts. "Powder for Suspension" is taken as a liquid.
const FORM_KINDS: [RegExp, FormKind][] = [
  [/tablet/i, "Tablet"],
  [/capsule/i, "Capsule"],
  [/injection|infusion|ampoule|vial/i, "Injection"],
  [/drop/i, "Drops"],
  [/mouth\s?wash|rinse/i, "Mouthwash"],
  [/syrup|suspension|oral solution|elixir/i, "Liquid"],
  [/inhaler/i, "Inhaler"],
  [/spray/i, "Spray"],
  [/suppository/i, "Suppository"],
  [/gel|paste|cream|ointment/i, "Gel"],
  [/powder|sachet/i, "Powder"],
];

/** "Tablet (Delayed Release)" is taken like any other tablet. */
export const getFormKind = (form: string): FormKind =>
  FORM_KINDS.find(([pattern]) => pattern.test(form))?.[1] ?? "Other";

const AMOUNTS: Record<FormKind, string[]> = {
  Tablet: ["½ tablet", "1 tablet", "2 tablets"],
  Capsule: ["1 capsule", "2 capsules"],
  Liquid: ["2.5 ml", "5 ml", "10 ml"],
  Mouthwash: ["5 ml", "10 ml", "15 ml"],
  Gel: ["Thin layer", "Pea size"],
  Drops: ["0.5 ml", "1 ml", "2 drops", "5 drops"],
  Spray: ["1 spray", "2 sprays"],
  Inhaler: ["1 puff", "2 puffs"],
  Injection: ["1 injection"],
  Suppository: ["1 suppository"],
  Powder: ["1 sachet", "2 sachets"],
  Other: ["1 dose"],
};

export const getAmounts = (form: string) => AMOUNTS[getFormKind(form)];

const FIRST_AMOUNT: Partial<Record<FormKind, string>> = {
  Tablet: "1 tablet",
  Liquid: "5 ml",
  Mouthwash: "10 ml",
  // Mostly for children, by weight, so the doctor always chooses
  Drops: "",
};

/** "Napa 500 mg" */
export const formatMedicine = ({ name, strength }: MedicineLabel) =>
  `${name} ${strength}`.trim();

/** "Paracetamol, tablet" */
export const describeMedicine = ({ generic, form }: MedicineLabel) =>
  generic ? `${generic}, ${form.toLowerCase()}` : form;

/** The files number the priorities to sort them, as in "1 Core". */
export const formatPriority = (priority: string) => priority.replace(/^\d+\s*/, "");

const joinWords = (words: string[]) =>
  words.length > 1
    ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
    : (words[0] ?? "");

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const formatDays = (days: number) => `${days} ${days === 1 ? "day" : "days"}`;

/** "1 tablet in the morning and at night, after food" */
export const describeDose = ({ amount, times, food }: Dose) =>
  capitalize(
    `${amount} ${joinWords(TIME_WORDS.filter((_, index) => times[index]))}`.trim(),
  ) + (food === "Any time" ? ", with or without food" : `, ${food.toLowerCase()}`);

export const describeDoseAndDays = (dose: Dose) =>
  dose.days ? `${describeDose(dose)}, for ${formatDays(dose.days)}` : describeDose(dose);

/** "15 tablets", or empty when it cannot be counted. */
export const getTotal = ({ amount, times, days }: Dose) => {
  const match = amount.match(/^(\d+(?:\.\d+)?)?\s*(½)?\s*(tablet|capsule|sachet|ml)s?$/i);
  if (!match || (!match[1] && !match[2]) || !days) return "";
  const each = Number(match[1] ?? 0) + (match[2] ? 0.5 : 0);
  const count = each * times.filter(Boolean).length * days;
  const unit = match[3].toLowerCase();
  if (!count) return "";
  if (unit === "ml") return `${count} ml`;
  const whole = Math.ceil(count);
  return `${whole} ${unit}${whole === 1 ? "" : "s"}`;
};

/** What is still missing before it can be signed, or empty. */
export const getMissing = ({ amount, times, days }: Dose) => {
  if (!times.some(Boolean)) return "Choose when to take it";
  if (!amount.trim()) return "Choose how much each time";
  if (!days) return "Choose for how many days";
  return "";
};

/**
 * A medicine ready to edit. It starts with the doctor's own last dose. Without
 * one, the times and the days stay empty, so nobody signs a guess.
 */
export const startDose = (medicine: Medicine, usual?: Dose): DraftMedicine => ({
  medicineId: medicine._id,
  name: medicine.name,
  generic: medicine.generic,
  strength: medicine.strength,
  form: medicine.form,
  manufacturer: medicine.manufacturer,
  amount: usual?.amount ?? FIRST_AMOUNT[getFormKind(medicine.form)] ?? getAmounts(medicine.form)[0],
  times: usual?.times ?? [false, false, false],
  food: usual?.food ?? "After food",
  days: usual?.days ?? null,
});

export const toDose = ({ medicineId, amount, times, food, days }: Dose): Dose => ({
  medicineId,
  amount,
  times,
  food,
  days,
});

export const formatTeeth = (teeth: number[]) =>
  teeth.length ? `${teeth.length > 1 ? "Teeth" : "Tooth"} ${teeth.join(", ")}` : "";

export const formatNextVisit = (nextVisit: NextVisit) =>
  nextVisit === "If needed" ? "Only if needed" : `In ${nextVisit}`;

export const formatLongDate = (moment: string | Date) =>
  new Date(moment).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export const formatShortDate = (moment: Date) =>
  moment.toLocaleDateString("en-US", { month: "short", day: "numeric" });

const addDays = (moment: string, days: number) => {
  const date = new Date(moment);
  date.setDate(date.getDate() + days);
  return date;
};

/** The last day of a medicine that is started on the day it was signed. */
export const getLastDay = (signedAt: string, days: number) =>
  addDays(signedAt, days - 1);

/** Around when to come back, or null when it is only if needed. */
export const getReturnDay = (signedAt: string, nextVisit: NextVisit) => {
  if (nextVisit === "If needed") return null;
  if (nextVisit !== "1 month") return addDays(signedAt, nextVisit === "3 days" ? 3 : 7);
  const date = new Date(signedAt);
  const day = date.getDate();
  date.setMonth(date.getMonth() + 1);
  // January 31 and one month is the last day of February, not March
  if (date.getDate() !== day) date.setDate(0);
  return date;
};

export const getFirstName = (name: string) => name.trim().split(/\s+/)[0];

/** Full years on a day, or null when the date of birth is not known. */
export const getAge = (dateOfBirth: string, on: string | Date = new Date()) => {
  if (!dateOfBirth) return null;
  const [year, month, day] = dateOfBirth.split("-").map(Number);
  const date = new Date(on);
  const hadBirthday =
    date.getMonth() + 1 > month ||
    (date.getMonth() + 1 === month && date.getDate() >= day);
  return date.getFullYear() - year - (hadBirthday ? 0 : 1);
};

export const formatAge = (dateOfBirth: string, on?: string | Date) => {
  const age = getAge(dateOfBirth, on);
  return age === null ? "" : `${age} ${age === 1 ? "year" : "years"}`;
};
