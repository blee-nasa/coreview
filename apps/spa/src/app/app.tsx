import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { MetadataProvider, SessionProvider, ToastProvider } from "@contexts";
import { Changelog, Home, Ui } from "@pages";
import { rootPath } from "@services";

import { Footer } from "@components/footer";
import { AppBar } from "@components/app-bar";

export function App() {
  return (
    <SessionProvider>
      <MetadataProvider>
        <ToastProvider>
          <BrowserRouter basename={`${rootPath()}_`}>
            <AppBar />
            <main className={classes.main}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/changelog" element={<Changelog />} />
                <Route path="/ui" element={<Ui />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </BrowserRouter>
        </ToastProvider>
      </MetadataProvider>
    </SessionProvider>
  );
}

const classes = {
  main: ["flex", "flex-col", "items-center", "w-full", "max-w-5xl", "mx-auto"].join(" "),
};
