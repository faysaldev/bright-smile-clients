// three already ships this small unzip tool, so no extra package is needed
import { unzipSync } from "three/examples/jsm/libs/fflate.module.js";

const MAX_FILE = 5 * 1024 * 1024;
const MAX_UNZIPPED = 60 * 1024 * 1024;

const parse = (bytes: Uint8Array | undefined) =>
  bytes &&
  new DOMParser().parseFromString(new TextDecoder().decode(bytes), "text/xml");

const all = (root: Document | Element | undefined, tag: string) =>
  root ? [...root.getElementsByTagNameNS("*", tag)] : [];

/** "C7" is column 2, counted from 0. */
const getColumn = (cell: string) =>
  [...cell.replace(/\d/g, "")].reduce(
    (total, letter) => total * 26 + letter.charCodeAt(0) - 64,
    0,
  ) - 1;

/** Style numbers that show a percent sign. Excel saves "0.2%" as 0.002. */
const getPercentStyles = (styles: Document | undefined) => {
  const own = all(styles, "numFmt")
    .filter((format) => format.getAttribute("formatCode")?.includes("%"))
    .map((format) => format.getAttribute("numFmtId"));
  const percent = new Set(["9", "10", ...own]);
  return new Set(
    all(all(styles, "cellXfs")[0], "xf").flatMap((style, index) =>
      percent.has(style.getAttribute("numFmtId")) ? [String(index)] : [],
    ),
  );
};

const joinText = (element: Element) =>
  all(element, "t")
    // Leave out reading hints for Japanese text
    .filter((text) => text.parentElement?.localName !== "rPh")
    .map((text) => text.textContent)
    .join("");

const round = (value: number) => String(Number(value.toPrecision(12)));

/** The first sheet of an .xlsx file as rows of text. Empty rows stay empty. */
export const readExcel = async (file: File): Promise<string[][]> => {
  if (!/\.xlsx$/i.test(file.name)) {
    throw new Error("Choose an Excel file that ends in .xlsx. In Excel, use Save as to make one.");
  }
  if (file.size > MAX_FILE) throw new Error("This file is over 5 MB. Split it into smaller lists.");

  let unzipped = 0;
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: ({ name, originalSize }) => {
        if (!/^xl\/(workbook|styles|sharedStrings|_rels\/|worksheets\/sheet)/.test(name)) return false;
        unzipped += originalSize;
        if (unzipped > MAX_UNZIPPED) throw new Error("too big");
        return true;
      },
    });
  } catch {
    throw new Error("This file could not be opened. Save it again in Excel and try once more.");
  }

  const sheetId = all(parse(files["xl/workbook.xml"]), "sheet")[0]?.getAttributeNS(
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "id",
  );
  const target = all(parse(files["xl/_rels/workbook.xml.rels"]), "Relationship")
    .find((link) => link.getAttribute("Id") === sheetId)
    ?.getAttribute("Target")
    ?.replace(/^\/?(xl\/)?/, "");
  const sheet = parse(files[`xl/${target}`]);
  if (!sheet) throw new Error("There is no sheet in this file.");

  const shared = all(parse(files["xl/sharedStrings.xml"]), "si").map(joinText);
  const percentStyles = getPercentStyles(parse(files["xl/styles.xml"]));

  const rows: string[][] = [];
  for (const row of all(sheet, "row")) {
    const cells: string[] = [];
    for (const cell of all(row, "c")) {
      const type = cell.getAttribute("t");
      const value = all(cell, "v")[0]?.textContent ?? "";
      let text = value;
      if (type === "s") text = shared[Number(value)] ?? "";
      else if (type === "inlineStr") text = joinText(cell);
      else if (type === "e") text = "";
      else if (!type || type === "n") {
        const isPercent = percentStyles.has(cell.getAttribute("s") ?? "");
        if (value) text = isPercent ? `${round(Number(value) * 100)}%` : round(Number(value));
      }
      const reference = cell.getAttribute("r");
      cells[reference ? getColumn(reference) : cells.length] = text
        .replace(/\s+/g, " ")
        .trim();
    }
    const number = Number(row.getAttribute("r")) || rows.length + 1;
    rows[number - 1] = Array.from(cells, (cell) => cell ?? "");
  }
  return Array.from(rows, (row) => row ?? []);
};
