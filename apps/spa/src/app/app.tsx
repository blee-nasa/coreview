import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { rootPath } from "@services";

import { Footer } from "@components/footer";
import { AppBar } from "@components/app-bar";

import { AppProviders } from "./providers";
import { AppRoutes } from "./routes";

export const App = () => {
  return (
    <AppProviders>
      <BrowserRouter basename={`${rootPath()}_`}>
        <AppBar />
        <main className={classes.main}>
          <AppRoutes />
        </main>
        <Footer />
      </BrowserRouter>
    </AppProviders>
  );
};

const classes = {
  main: ["flex", "flex-col", "items-center", "w-full", "max-w-5xl", "mx-auto"].join(" "),
};
