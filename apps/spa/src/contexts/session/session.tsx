import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchSession, type User } from "@services";

const SessionContext = createContext<User | null | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();

  useEffect(() => {
    fetchSession().then(setUser);
  }, []);

  return <SessionContext value={user}>{children}</SessionContext>;
}

export function useSession() {
  return useContext(SessionContext);
}
