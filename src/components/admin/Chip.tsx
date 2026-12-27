import { cn } from "@/src/lib/utils";

const TONES = {
  good: "bg-mint text-pine",
  open: "bg-amber text-brown",
  calm: "bg-pale",
  bad: "bg-rose text-wine",
  now: "bg-accent text-white",
  plain: "px-0 text-mute",
};

export type ChipTone = keyof typeof TONES;

export default function Chip({
  tone,
  children,
}: {
  tone: ChipTone;
  children: React.ReactNode;
}) {
  return <span data-tone={tone} className={cn("chip", TONES[tone])}>{children}</span>;
}
