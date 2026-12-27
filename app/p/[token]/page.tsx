import type { Metadata } from "next";
import { getClinic } from "@/src/lib/publicData";
import PrescriptionPage from "@/src/views/PrescriptionPage";

// The link is private to the patient: keep it out of search engines and out
// of the address sent to other sites
export const metadata: Metadata = {
  title: "Your prescription",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const [{ token }, clinic] = await Promise.all([params, getClinic()]);
  return <PrescriptionPage token={token} clinic={clinic} />;
}
