import { useEffect } from "react";

import { useSession } from "@contexts";
import { redirectToRails } from "@services";

import { Login } from "./login";

export function Home() {
  const user = useSession();

  // Temporary: the SPA dashboard isn't ready, so a signed-in visitor (e.g. a resumed remember-me session) goes to the Rails one.
  useEffect(() => {
    if (user) redirectToRails();
  }, [user]);

  return <div className="w-full flex justify-center">{user === null ? <Login /> : null}</div>;
}
