"use client";

import { useId, useLayoutEffect, useRef } from "react";

/**
 * A panel that slides in from the right, or a wide window in the middle. Render
 * it only while it is open.
 */
export default function Drawer({
  title,
  onClose,
  isCentered,
  children,
}: {
  title: string;
  onClose: () => void;
  isCentered?: boolean;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect closes it before it is removed, which returns the focus
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={isCentered ? "drawer drawer-centered" : "drawer"}
    >
      <div className="flex min-h-full flex-col gap-6 p-[clamp(1.25rem,3vw,2rem)]">
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-2xl font-semibold tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} className="site-button site-button-sm bg-pale">
            Close
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
