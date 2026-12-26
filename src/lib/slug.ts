/** "Why gums bleed?" becomes "why-gums-bleed", for a page address. */
export const toSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
