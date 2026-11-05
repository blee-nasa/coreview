import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { useSession } from "@contexts";
import { redirectToRails } from "@services";
import { ChangelogPage, HomePage, ProfilePage, UiPage } from "@pages";
const PUBLIC_PATHS = ["/", "/new", "/ui", "/forgot-password", "/sign-up", "/changelog"];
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
    const isPublic = PUBLIC_PATHS.includes(location.pathname);
    if (!isPublic) {
        if (user === undefined)
            return null;
        if (user === null) {
            return <Navigate to="/" replace state={{ returnTo: location.pathname + location.search + location.hash }} />;
        }
    }
    if (location.pathname === "/" && user && location.state?.returnTo) {
        return <Navigate to={location.state.returnTo} replace />;
    }
    return (<Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/new" element={<Redirect to="documents/new/" />} />
        <Route path="/in-review" element={<Redirect to="documents/" />} />
        <Route path="/complete" element={<Redirect to="approved_docs/" />} />
        <Route path="/archive" element={<Redirect to="archived_docs/" />} />
        <Route path="/invite" element={<p>[invite page]</p>} />
        <Route path="/assign" element={<p>[assign page]</p>} />
        <Route path="/users/" element={<p>[users page]</p>} />
        <Route path="/subjects" element={<p>[subjects page]</p>} />
        <Route path="/groups" element={<p>[groups page]</p>} />
        <Route path="/app-settings" element={<p>[app-settings page]</p>} />
        <Route path="/request" element={<p>[request page]</p>} />
        <Route path="/changelog" element={<ChangelogPage />} />
        <Route path="/ui" element={<UiPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>);
};
