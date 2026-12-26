/** The trimmed text of a form field. */
export const getText = (form: FormData, name: string) =>
  String(form.get(name) ?? "").trim();

/** One entry for each line that has text. */
export const getLines = (form: FormData, name: string) =>
  getText(form, name)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
