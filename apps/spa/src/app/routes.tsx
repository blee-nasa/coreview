import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { useSession } from "@contexts";
import { redirectToRails } from "@services";
import { Changelog, ForgotPassword, Home, SignUp, Ui } from "@pages";

const PUBLIC_PATHS = ["/", "/new", "/ui", "/forgot-password", "/sign-up", "/changelog"];

function RedirectToNewDocument() {
  useEffect(() => redirectToRails("documents/new/"), []);
  return null;
}

export function AppRoutes() {
  const user = useSession();
  const location = useLocation();
  const isPublic = PUBLIC_PATHS.includes(location.pathname);

  if (!isPublic) {
    if (user === undefined) return null;
    if (user === null) {
      return <Navigate to="/" replace state={{ returnTo: location.pathname + location.search + location.hash }} />;
    }
  }

  if (location.pathname === "/" && user && location.state?.returnTo) {
    return <Navigate to={location.state.returnTo} replace />;
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/new" element={<RedirectToNewDocument />} />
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
  );
}
