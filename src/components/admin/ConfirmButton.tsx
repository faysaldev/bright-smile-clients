"use client";

import { useState } from "react";
import { cn } from "@/src/lib/utils";

/** Asks once more, in the same place, before doing something final. */
export default function ConfirmButton({
  label,
  confirmLabel,
  keepLabel = "Keep",
  onConfirm,
  disabled,
  className = "text-button text-wine",
}: {
  label: string;
  confirmLabel: string;
  keepLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
}) {
  // null until used, so the button only takes the focus when it comes back
  const [isAsking, setIsAsking] = useState<boolean | null>(null);

  if (!isAsking) {
    return (
      <button
        type="button"
        autoFocus={isAsking === false}
        disabled={disabled}
        onClick={() => setIsAsking(true)}
        className={cn(className)}
      >
        {label}
      </button>
    );
  }
  return (
    <span role="group" aria-label={`${confirmLabel}?`} className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setIsAsking(false);
          onConfirm();
        }}
        className="site-button site-button-sm bg-wine text-white"
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        autoFocus
        onClick={() => setIsAsking(false)}
        className="site-button site-button-sm bg-pale"
      >
        {keepLabel}
      </button>
    </span>
  );
}
