"use client";

import { store } from "@/src/redux/store/store";
import { Provider } from "react-redux";
import { Toaster } from "sonner";

/** For pages that load or send data in the browser. The others stay lighter without it. */
const ReduxProvider = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>
    {children}
    <Toaster position="top-center" richColors style={{ fontFamily: "inherit" }} />
  </Provider>
);

export default ReduxProvider;
