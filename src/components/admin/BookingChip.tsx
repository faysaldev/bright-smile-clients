import Chip, { type ChipTone } from "@/src/components/admin/Chip";
import type { BookingStatus } from "@/src/lib/adminTypes";

const TONES: Record<BookingStatus, ChipTone> = {
  Pending: "open",
  Confirmed: "good",
  Completed: "calm",
  Cancelled: "bad",
};

export default function BookingChip({ status }: { status: BookingStatus }) {
  return <Chip tone={TONES[status]}>{status}</Chip>;
}
