import CareIcon from "@/src/components/care/CareIcon";
import { cn } from "@/src/lib/utils";

/** Always says something, so "not asked" never looks like "no allergies". */
export default function AllergyChip({
  allergies,
  allergiesChecked,
}: {
  allergies: string[];
  allergiesChecked: boolean;
}) {
  const hasAny = allergies.length > 0;
  return (
    <span
      className={cn(
        "chip gap-2 py-1.5 whitespace-normal",
        hasAny ? "bg-rose text-wine" : allergiesChecked ? "bg-mint text-pine" : "bg-amber text-brown",
      )}
    >
      {(hasAny || !allergiesChecked) && <CareIcon name="warn" size={18} />}
      {hasAny
        ? `Allergic to ${allergies.join(", ").toLowerCase()}`
        : allergiesChecked
          ? "No known allergies"
          : "Allergies not asked yet"}
    </span>
  );
}
