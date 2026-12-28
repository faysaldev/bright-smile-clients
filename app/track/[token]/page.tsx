import type { Metadata } from "next";
import { getClinic } from "@/src/lib/publicData";
import ReduxProvider from "@/src/Provider/ReduxProvider";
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
  const [{ token }, { phone, phoneHref }] = await Promise.all([params, getClinic()]);
  return (
    <ReduxProvider>
      <TrackPage token={token} phone={phone} phoneHref={phoneHref} />
    </ReduxProvider>
  );
}
