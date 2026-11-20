import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { fetchSession, type User } from "@services";
type SetUser = Dispatch<SetStateAction<User | null | undefined>>;
const SessionContext = createContext<User | null | undefined>(undefined);
const SetSessionContext = createContext<SetUser>(() => { });
export const SessionProvider = ({ children }: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>();
  useEffect(() => {
    fetchSession().then(setUser).catch(() => setUser(null));
  }, []);
  return (
    <SessionContext value={user}>
      <SetSessionContext value={setUser}>{children}</SetSessionContext>
    </SessionContext>
  );
};
export const useSession = () => {
  return useContext(SessionContext);
};
export const useSetSession = () => {
  return useContext(SetSessionContext);
};
