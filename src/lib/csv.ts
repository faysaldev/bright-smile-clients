const SEPARATORS = [",", ";", "\t"];

/** Excel on some computers saves a CSV in an older alphabet than UTF-8. */
const decode = (bytes: ArrayBuffer) => {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
};

/** A .csv file as rows of text. Text in quotes may hold commas and new lines. */
export const readCsv = async (file: File): Promise<string[][]> => {
  const text = decode(await file.arrayBuffer());
  const titles = text.slice(0, text.search(/[\r\n]|$/));
  const separator = SEPARATORS.reduce((best, option) =>
    titles.split(option).length > titles.split(best).length ? option : best,
  );

  const rows: string[][] = [[]];
  let cell = "";
  let isQuoted = false;
  const endCell = () => {
    rows[rows.length - 1].push(cell.replace(/\s+/g, " ").trim());
    cell = "";
  };
  for (let at = 0; at < text.length; at++) {
    const letter = text[at];
    if (isQuoted) {
      if (letter !== '"') cell += letter;
      else if (text[at + 1] === '"') cell += text[++at];
      else isQuoted = false;
    } else if (letter === '"' && !cell.trim()) {
      isQuoted = true;
      cell = "";
    } else if (letter === separator) {
      endCell();
    } else if (letter === "\n" || (letter === "\r" && text[at + 1] !== "\n")) {
      endCell();
      rows.push([]);
    } else {
      cell += letter;
    }
  }
  endCell();
  if (isQuoted) throw new Error("A quotation mark in this file is never closed, so it cannot be read safely.");
  return rows;
};
