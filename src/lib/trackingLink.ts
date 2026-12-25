import { toast } from "sonner";

export const getTrackingLink = (token: string) =>
  `${window.location.origin}/track/${token}`;

export const copyTrackingLink = async (token: string) => {
  const link = getTrackingLink(token);
  try {
    await navigator.clipboard.writeText(link);
    toast.success("Queue link copied");
  } catch {
    // Browsers block the clipboard on pages without https
    window.prompt("Copy this link:", link);
  }
};
