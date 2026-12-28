import type { Metadata } from "next";
import ReduxProvider from "@/src/Provider/ReduxProvider";
import WaitingRoomPage from "@/src/views/WaitingRoomPage";

export const metadata: Metadata = {
  title: "Waiting room",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ReduxProvider>
      <WaitingRoomPage />
    </ReduxProvider>
  );
}
