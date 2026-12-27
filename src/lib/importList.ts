import { readCsv } from "@/src/lib/csv";
import { readExcel } from "@/src/lib/excel";

export type ListType = "medicines" | "tests";

interface Field {
  name: string;
  /** Also the column title in the clinic's own files */
  label: string;
  /** Other column titles that mean this field */
  titles?: string[];
  isRequired?: boolean;
  max: number;
}

export const LISTS: Record<ListType, { one: string; many: string; fields: Field[] }> = {
  medicines: {
    one: "medicine",
    many: "medicines",
    fields: [
      { name: "name", label: "Brand Name", titles: ["brand", "medicine name", "medicine", "name"], isRequired: true, max: 120 },
      { name: "generic", label: "Generic Name", titles: ["generic"], isRequired: true, max: 200 },
      { name: "strength", label: "Strength", max: 60 },
      { name: "form", label: "Dosage Form", titles: ["form"], isRequired: true, max: 60 },
      { name: "manufacturer", label: "Manufacturer", titles: ["company"], max: 120 },
      { name: "category", label: "Dental Category", titles: ["category", "group"], max: 80 },
      { name: "priority", label: "Priority", max: 40 },
      { name: "use", label: "Dental Use", titles: ["use", "indication"], max: 300 },
      { name: "caution", label: "Caution", titles: ["cautions", "warning"], max: 500 },
      { name: "type", label: "Medicine Type", titles: ["type"], max: 60 },
      { name: "source", label: "Source URL", titles: ["source", "url", "link"], max: 300 },
    ],
  },
  tests: {
    one: "test",
    many: "tests",
    fields: [
      { name: "name", label: "Test Name", titles: ["test"], isRequired: true, max: 120 },
      { name: "group", label: "Dental Group", titles: ["group"], max: 80 },
      { name: "priority", label: "Priority", max: 40 },
      { name: "category", label: "Original Category", titles: ["category"], max: 80 },
      { name: "purpose", label: "Dental Purpose", titles: ["purpose"], max: 300 },
    ],
  },
};

/** "Brand Name" becomes "Brand name" on the page. */
export const formatLabel = (label: string) =>
  label.charAt(0) + label.slice(1).toLowerCase().replace("url", "link");

export interface ReadList {
  type: ListType;
  items: Record<string, string>[];
  /** Rows that cannot be imported, with the row number in the file */
  skipped: { row: number; reason: string }[];
}

const MAX_FILE = 10 * 1024 * 1024;

/** The column of each field. A field without a column is left out. */
const matchColumns = (type: ListType, titles: string[]) => {
  const names = titles.map((title) => title.toLowerCase().replace(/[_\s]+/g, " ").trim());
  return new Map(
    LISTS[type].fields.flatMap((field) => {
      const column = [field.label.toLowerCase(), ...(field.titles ?? [])]
        .map((title) => names.indexOf(title))
        .find((index) => index >= 0);
      return column === undefined ? [] : [[field.name, column] as const];
    }),
  );
};

const getMissing = (type: ListType, columns: Map<string, number>) =>
  LISTS[type].fields.filter(({ name, isRequired }) => isRequired && !columns.has(name));

/** Reads a CSV or Excel file, and tells from its titles which list it is. */
export const readList = async (file: File): Promise<ReadList> => {
  if (file.size > MAX_FILE) throw new Error("This file is over 10 MB. Split it into smaller lists.");
  const rows = await (/\.csv$/i.test(file.name) ? readCsv(file) : readExcel(file));
  const titles = rows[0] ?? [];
  const lists = (["medicines", "tests"] as const).map((type) => ({ type, columns: matchColumns(type, titles) }));
  const list = lists.find(({ type, columns }) => !getMissing(type, columns).length);
  if (!list) {
    throw new Error(
      `Row 1 needs the column titles. Medicines need ${getMissing("medicines", new Map()).map(({ label }) => label).join(", ")}, and tests need Test Name.`,
    );
  }

  const { type, columns } = list;
  const items: ReadList["items"] = [];
  const skipped: ReadList["skipped"] = [];
  rows.slice(1).forEach((cells, index) => {
    if (!cells.some(Boolean)) return;
    const reasons: string[] = [];
    const item: Record<string, string> = {};
    for (const { name, label, isRequired, max } of LISTS[type].fields) {
      // A column the file does not have must not empty what is already saved
      if (!columns.has(name)) continue;
      const value = cells[columns.get(name)!] ?? "";
      if (isRequired && !value) reasons.push(`no ${label.toLowerCase()}`);
      if (value.length > max) reasons.push(`${label.toLowerCase()} is too long`);
      item[name] = value;
    }
    if (item.source && !/^https?:\/\//i.test(item.source)) item.source = "";
    if (reasons.length) skipped.push({ row: index + 2, reason: reasons.join(", ") });
    else items.push(item);
  });
  if (!items.length && !skipped.length) throw new Error("There is nothing below the column titles.");
  return { type, items, skipped };
};
