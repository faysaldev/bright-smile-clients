import type { Metadata } from "next";
import WaitingRoomPage from "@/src/views/WaitingRoomPage";

export const metadata: Metadata = {
  title: "Waiting room",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <WaitingRoomPage />;
}
