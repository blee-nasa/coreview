import { BrowserRouter, Navigate, Route, Routes } from "react-router";

import { MetadataProvider, SessionProvider, ToastProvider } from "@contexts";
import { Changelog, ForgotPassword, Home, SignUp, Ui } from "@pages";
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
                <Route path="/new" element={<p>[new page]</p>} />
                <Route path="/in-review" element={<p>[in-review page]</p>} />
                <Route path="/complete" element={<p>[complete page]</p>} />
                <Route path="/archive" element={<p>[archive page]</p>} />
                <Route path="/invite" element={<p>[invite page]</p>} />
                <Route path="/assign" element={<p>[assign page]</p>} />
                <Route path="/users/" element={<p>[users page]</p>} />
                <Route path="/subjects" element={<p>[subjects page]</p>} />
                <Route path="/groups" element={<p>[groups page]</p>} />
                <Route path="/app-settings" element={<p>[app-settings page]</p>} />
                <Route path="/request" element={<p>[request page]</p>} />
                <Route path="/changelog" element={<Changelog />} />
                <Route path="/sign-up" element={<SignUp />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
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
