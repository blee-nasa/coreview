import "./HomePage.css";
import { useSession } from "@contexts";
import { DashboardView } from "./DashboardView";
import { LoginView } from "./LoginView";

export const HomePage = () => {

  const user = useSession();

  return (
    <div className="HomePage">
      {user === null ? <LoginView /> : user ? <DashboardView /> : null}
    </div>
  );
};
