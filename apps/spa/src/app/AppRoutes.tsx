import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { useSession, useToasts } from "@contexts";
import { canAccess, getPageAccess, redirectToRails } from "@services";
import { ChangelogPage, HomePage, NewDocumentPage, ProfilePage, UiPage, ArchivePage, InvitePage } from "@pages";
const NOT_FOUND_MESSAGE = "Page not found.";
// Also used for pages the user can't access, so their existence isn't revealed.
const NotFound = () => {
  const { addToast } = useToasts();
  useEffect(() => {
    addToast("error", NOT_FOUND_MESSAGE);
  }, [addToast]);
  return <Navigate to="/" replace />;
};
interface RedirectProps {
  to: string;
}
const Redirect = ({ to }: RedirectProps) => {
  useEffect(() => redirectToRails(to), []);
  return null;
};
export const AppRoutes = () => {
  const user = useSession();
  const location = useLocation();
  const access = getPageAccess(location.pathname);
  if (access !== "public") {
    if (user === undefined)
      return null;
    if (user === null) {
      return <Navigate to="/" replace state={{ returnTo: location.pathname + location.search + location.hash }} />;
    }
  }
  if (location.pathname === "/" && user && location.state?.returnTo) {
    return <Navigate to={location.state.returnTo} replace />;
  }
  if (!canAccess(location.pathname, user)) {
    return <NotFound />;
  }
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/active" element={<HomePage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/new" element={<NewDocumentPage />} />
      <Route path="/archive" element={<ArchivePage />} />
      <Route path="/invite" element={<InvitePage />} />
      <Route path="/assign" element={<p>[assign page]</p>} />
      <Route path="/users/" element={<p>[users page]</p>} />
      <Route path="/subjects" element={<p>[subjects page]</p>} />
      <Route path="/groups" element={<p>[groups page]</p>} />
      <Route path="/app-settings" element={<p>[app-settings page]</p>} />
      <Route path="/request" element={<p>[request page]</p>} />
      <Route path="/changelog" element={<ChangelogPage />} />
      <Route path="/ui" element={<UiPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};
