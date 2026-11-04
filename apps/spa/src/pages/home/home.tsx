import { useSession } from "@contexts";

import { Dashboard } from "./dashboard";
import { Login } from "./login";

export const Home = () => {
  const user = useSession();

  return <div className="w-full flex justify-center">{user === null ? <Login /> : user ? <Dashboard /> : null}</div>;
};
