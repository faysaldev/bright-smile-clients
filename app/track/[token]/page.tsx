import type { Metadata } from "next";
import TrackPage from "@/src/views/TrackPage";

// The link is private to the patient: keep it out of search engines and out
// of the address sent to other sites
export const metadata: Metadata = {
  title: "Your place in the queue",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <TrackPage token={token} />;
}
