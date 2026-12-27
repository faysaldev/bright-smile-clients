import { encode } from "uqr";

/** A link as one drawing path, for the page and for the PDF. */
export const getQrPath = (url: string) => {
  const { data, size } = encode(url, { ecc: "M", border: 0 });
  const path = data
    .flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : "")))
    .join("");
  return { path, size };
};
