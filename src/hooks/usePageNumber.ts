import { useSearchParams } from "next/navigation";

/** The address of this page with one value changed, or left out. */
export const getAddressWith = (name: string, value?: string) => {
  const params = new URLSearchParams(window.location.search);
  if (value) params.set(name, value);
  else params.delete(name);
  return params.size ? `?${params}` : window.location.pathname;
};

/**
 * The page of a list, kept in the address. The back button returns to the
 * same page after opening something, and a refresh stays on it.
 */
export const usePageNumber = () => {
  const page = Math.max(parseInt(useSearchParams().get("page") ?? "", 10) || 1, 1);

  const getAddress = (next: number) =>
    getAddressWith("page", next > 1 ? String(next) : undefined);

  return {
    page,
    openPage: (next: number) => {
      window.history.pushState(null, "", getAddress(next));
      window.scrollTo({ top: 0 });
    },
    /** For another search or filter, which starts at the first page. */
    startAgain: () => {
      if (page > 1) window.history.replaceState(null, "", getAddress(1));
    },
  };
};
