"use client";

import { X } from "lucide-react";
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
        <header className="flex items-center justify-between gap-4">
          <h2 id={titleId} className="admin-heading text-[1.7rem]">{title}</h2>
          <button type="button" onClick={onClose} className="site-button size-11 bg-white p-0" aria-label="Close">
            <X size={19} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
