/** The API's own message for a failed request, or the fallback. */
export const getErrorMessage = (error: unknown, fallback: string) =>
  (error as { data?: { message?: string } })?.data?.message || fallback;
