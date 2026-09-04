import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { NavBar } from "@components/nav-bar";
import { SessionProvider } from "@contexts";
import { Changelog, Home, Ui } from "@pages";
import { rootPath } from "@services";

export function App() {
  return (
    <SessionProvider>
      <BrowserRouter basename={`${rootPath()}_`}>
        <NavBar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/changelog" element={<Changelog />} />
          <Route path="/ui" element={<Ui />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
