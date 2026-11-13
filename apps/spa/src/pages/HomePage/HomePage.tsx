import "./HomePage.css";
import { useEffect } from "react";
import { useSession } from "@contexts";
import { redirectToRails } from "@services";
import { DashboardView } from "./DashboardView";
import { LoginView } from "./LoginView";

export const HomePage = () => {

  const user = useSession();

  useEffect(() => {
    if (user?.spaOptOut) redirectToRails();
  }, [user?.spaOptOut]);

  if (user?.spaOptOut) return null;

  return (
    <div className="HomePage">
      {user === null ? <LoginView /> : user ? <DashboardView /> : null}
    </div>
  );
};
