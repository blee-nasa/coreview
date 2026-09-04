import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { MetadataProvider, SessionProvider } from "@contexts";
import { Changelog, Home, Ui } from "@pages";
import { rootPath } from "@services";

import { Footer } from "@components/footer";
import { AppBar } from "@components/app-bar";

export function App() {
  return (
    <SessionProvider>
      <MetadataProvider>
        <BrowserRouter basename={`${rootPath()}_`}>
          <AppBar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/changelog" element={<Changelog />} />
            <Route path="/ui" element={<Ui />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </MetadataProvider>
    </SessionProvider>
  );
}
