import { cn } from "@/src/lib/utils";

/** Ends the section above in a smile. `above` is the colour of that section. */
export default function SmileEdge({
  above,
  band = "bg-foam",
}: {
  above: string;
  band?: string;
}) {
  return (
    <div aria-hidden="true" className="smile-edge">
      <div className={cn("smile-edge-band", band)} />
      <div className={cn("smile-edge-above", above)} />
    </div>
  );
}
