import { useSession } from "@contexts";

import { Login } from "./login/login";

export function Home() {
  const user = useSession();

  return <div>{!user ? <Login /> : <>Welcome, {user.name}</>}</div>;
}
