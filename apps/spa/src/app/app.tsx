import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { rootPath } from "@services";

import { Footer } from "@components/footer";
import { AppBar } from "@components/app-bar";

import { AppProviders } from "./providers";
import { AppRoutes } from "./routes";

export const App = () => {
  const [loggingOut, setLoggingOut] = useState(false);

  return (
    <AppProviders>
      <BrowserRouter basename={`${rootPath()}_`}>
        <div inert={loggingOut} aria-busy={loggingOut}>
          <AppBar onLoggingOutChange={setLoggingOut} />
          <main className={classes.main}>
            <AppRoutes />
          </main>
          <Footer />
        </div>
        {loggingOut && (
          <div role="status" aria-live="polite" className={classes.logoutOverlay}>
            Logging out...
          </div>
        )}
      </BrowserRouter>
    </AppProviders>
  );
};

const classes = {
  main: ["flex", "flex-col", "items-center", "w-full", "max-w-5xl", "mx-auto"].join(" "),
  logoutOverlay: ["fixed", "inset-0", "z-[60]", "flex", "items-center", "justify-center", "bg-base/40", "font-medium"].join(" "),
};
