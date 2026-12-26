"use client";

import { PersistGate } from "redux-persist/integration/react";
import { persistor } from "@/src/redux/store/store";

/** Waits for the saved login, so admins are not sent to the login page. */
export default function SavedLoginGate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PersistGate
      persistor={persistor}
      loading={
        <div className="flex h-screen w-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent motion-reduce:animate-none" />
        </div>
      }
    >
      {children}
    </PersistGate>
  );
}
