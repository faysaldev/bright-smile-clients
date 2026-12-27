import { FORMS, KINDS, PLACES } from "@/src/lib/careTypes";

export type ListType = "medicines" | "tests";

type Values = Record<string, string>;

interface Field {
  name: string;
  label: string;
  isOptional?: boolean;
  /** Column titles that mean this field */
  titles: RegExp;
  /** The only values allowed, each with other ways to write it */
  options?: readonly string[];
  aliases?: [RegExp, string][];
  placeholder?: string;
  check?: (value: string) => string;
  max: number;
}

export const LISTS: Record<
  ListType,
  { one: string; many: string; keyFields: string[]; fields: Field[] }
> = {
  medicines: {
    one: "medicine",
    many: "medicines",
    keyFields: ["name", "strength", "form"],
    fields: [
      { name: "name", label: "Name", titles: /^(medicine|drug|generic|brand|product)?\s*(name)?$/i, max: 120 },
      {
        name: "strength",
        label: "Strength",
        titles: /strength|power|concentration|^dos(e|age)$/i,
        placeholder: "Such as 200 mg",
        // A bare "500" could be mg or mcg, so a person has to say which
        check: (value) => (/[a-z%]/i.test(value) ? "" : "Strength has no unit"),
        max: 60,
      },
      {
        name: "form",
        label: "Form",
        titles: /form|type|shape/i,
        options: FORMS,
        aliases: [
          [/^tabs?\b|^tablets?\b/i, "Tablet"],
          [/^caps?\b|^capsules?\b/i, "Capsule"],
          [/syrup|suspension/i, "Syrup"],
          [/mouth\s*(wash|rinse)|rinse/i, "Mouthwash"],
          [/gel/i, "Gel"],
          [/cream|ointment|paste/i, "Cream"],
          [/drop/i, "Drops"],
          [/spray/i, "Spray"],
          [/^inj|ampoule|vial/i, "Injection"],
          [/powder|sachet/i, "Powder"],
        ],
        max: 60,
      },
      { name: "group", label: "Group", titles: /group|family|class|category/i, placeholder: "Such as Penicillin", max: 60 },
    ],
  },
  tests: {
    one: "test",
    many: "tests",
    keyFields: ["name"],
    fields: [
      { name: "name", label: "Name", titles: /^(test|investigation|exam)?\s*(name)?$/i, max: 120 },
      {
        name: "kind",
        label: "Kind",
        titles: /kind|type|category|group/i,
        options: KINDS,
        aliases: [
          [/imag|x.?ray|scan|radio|ultra/i, "Imaging"],
          [/lab|blood|urine|patho/i, "Lab"],
        ],
        max: 60,
      },
      {
        name: "place",
        label: "Where",
        titles: /where|place|location/i,
        options: PLACES,
        aliases: [
          [/clinic|in.?house|here/i, "At the clinic"],
          [/out|extern|lab|hospital/i, "Outside lab"],
        ],
        max: 60,
      },
      { name: "preparation", label: "How to prepare", titles: /prepar|instruction|note/i, isOptional: true, max: 200 },
    ],
  },
};

export interface Problem {
  field: Field;
  text: string;
}

export interface ImportRow {
  /** The row number in Excel */
  row: number;
  values: Values;
  /** What the file has wrong, whether or not it was fixed on screen */
  problems: Problem[];
  state: "ready" | "fix" | "listed" | "repeated";
  repeats?: number;
}

/** The column for each field, matched by its title. -1 leaves it out. */
export const matchColumns = (type: ListType, titles: string[]) => {
  const free = new Set(titles.keys());
  return Object.fromEntries(
    LISTS[type].fields.map((field) => {
      const column = [...free].find((index) => titles[index] && field.titles.test(titles[index]));
      if (column === undefined) return [field.name, -1];
      free.delete(column);
      return [field.name, column];
    }),
  );
};

const normalize = ({ options, aliases }: Field, value: string) => {
  const text = value.replace(/\s+/g, " ").trim();
  if (!options) return text;
  return (
    options.find((option) => option.toLowerCase() === text.toLowerCase()) ??
    aliases?.find(([pattern]) => pattern.test(text))?.[1] ??
    text
  );
};

const getProblem = (field: Field, value: string) => {
  if (!value) return field.isOptional ? "" : `No ${field.label.toLowerCase()}`;
  if (value.length > field.max) return `${field.label} is too long`;
  if (field.options && !field.options.includes(value)) {
    return `${field.label} "${value.slice(0, 30)}" is not known`;
  }
  return field.check?.(value) ?? "";
};

/** The API uses the same rule to tell if two rows are the same. */
const getKey = (type: ListType, item: object) =>
  LISTS[type].keyFields
    .map((name) => String((item as Values)[name]).toLowerCase().replace(/\s+/g, ""))
    .join("|");

export const checkRows = ({
  type,
  rows,
  columns,
  fixes,
  existing,
}: {
  type: ListType;
  /** Without the titles */
  rows: string[][];
  columns: Record<string, number>;
  fixes: Record<number, Values>;
  existing: object[];
}): ImportRow[] => {
  const { fields } = LISTS[type];
  const listed = new Set(existing.map((item) => getKey(type, item)));
  const seen = new Map<string, number>();

  return rows.flatMap((cells, index): ImportRow[] => {
    if (!cells.some(Boolean)) return [];
    const row = index + 2;
    const fromFile = Object.fromEntries(
      fields.map((field) => [field.name, normalize(field, cells[columns[field.name]] ?? "")]),
    );
    const problems = fields.flatMap((field) => {
      const text = getProblem(field, fromFile[field.name]);
      return text ? [{ field, text }] : [];
    });
    const values = { ...fromFile, ...fixes[row] };
    if (fields.some((field) => getProblem(field, values[field.name].trim()))) {
      return [{ row, values, problems, state: "fix" }];
    }
    const key = getKey(type, values);
    const repeats = seen.get(key);
    if (repeats) return [{ row, values, problems, state: "repeated", repeats }];
    seen.set(key, row);
    return [
      { row, values, problems, state: listed.has(key) ? "listed" : "ready" },
    ];
  });
};
