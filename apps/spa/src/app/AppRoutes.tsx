import { Navigate, Route, Routes, useLocation } from "react-router";
import { NotFound } from "@components/NotFound";
import { useSession } from "@contexts";
import { canAccess, getPageAccess } from "@services";
import { AssignmentsPage, AuthorsPage, ChangelogPage, DocumentPage, EditDocumentPage, GroupsPage, HomePage, NewDocumentPage, ProfilePage, SettingsPage, SubjectsPage, UiPage, ArchivePage, InvitePage, UsersPage } from "@pages";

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
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/new" element={<NewDocumentPage />} />
      <Route path="/archive" element={<ArchivePage />} />
      <Route path="/documents/:id" element={<DocumentPage />} />
      <Route path="/documents/:id/edit" element={<EditDocumentPage />} />
      <Route path="/invite" element={<InvitePage />} />
      <Route path="/assign" element={<AssignmentsPage />} />
      <Route path="/users/" element={<UsersPage />} />
      <Route path="/authors" element={<AuthorsPage />} />
      <Route path="/subjects" element={<SubjectsPage />} />
      <Route path="/groups" element={<GroupsPage />} />
      <Route path="/app-settings" element={<p>[app-settings page]</p>} />
      <Route path="/request" element={<p>[request page]</p>} />
      <Route path="/changelog" element={<ChangelogPage />} />
      <Route path="/ui" element={<UiPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};
