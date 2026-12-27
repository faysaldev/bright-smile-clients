/** One page of a list, as the server sends it. */
export interface Page<T> {
  items: T[];
  /** How many there are on all pages together */
  total: number;
  page: number;
  pages: number;
  pageSize: number;
}

export const getPage = <T,>(response: { data: T }) => response.data;

/** The page numbers to show, with a gap where some are left out. */
export const getPageNumbers = (page: number, pages: number): (number | "gap")[] => {
  const near = [1, page - 1, page, page + 1, pages];
  // Near an end there is room for more, so the row does not change its width
  if (page <= 3) near.push(2, 3, 4);
  if (page >= pages - 2) near.push(pages - 1, pages - 2, pages - 3);
  const shown = [...new Set(near)].filter((one) => one >= 1 && one <= pages).sort((a, b) => a - b);
  return shown.flatMap((one, index) => {
    const missing = index ? one - shown[index - 1] - 1 : 0;
    // A gap of a single page is that page
    if (missing === 1) return [one - 1, one];
    return missing ? ["gap" as const, one] : [one];
  });
};
