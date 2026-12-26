"use client";

import { useState } from "react";
import { getTrackingLink } from "@/src/lib/trackingLink";

/**
 * The patient's queue link inside a drawer. A drawer covers the messages at
 * the top of the page, so this one shows its own result.
 */
export default function CopyLinkButton({ token }: { token: string }) {
  const [isCopied, setIsCopied] = useState(false);
  const link = getTrackingLink(token);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setIsCopied(true);
    } catch {
      // The link is readable below, so it can still be selected
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={copy} className="site-button bg-pale">
        {isCopied ? "Queue link copied" : "Copy queue link"}
      </button>
      <p className="text-sm break-all text-mute select-all">{link}</p>
    </div>
  );
}
