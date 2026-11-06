import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useSession } from "./SessionProvider";

interface Cache {
  get: <T>(key: string) => T | undefined;
  set: <T>(key: string, value: T) => void;
}

const CacheContext = createContext<Cache>({ get: () => undefined, set: () => { } });

export const CacheProvider = ({ children }: { children: ReactNode }) => {
  const userId = useSession()?.id;
  const entriesRef = useRef(new Map<string, unknown>());

  useEffect(() => {
    if (userId === undefined) entriesRef.current.clear();
  }, [userId]);

  const cache = useMemo<Cache>(() => ({
    get: <T,>(key: string) => userId === undefined ? undefined : entriesRef.current.get(`${userId}:${key}`) as T | undefined,
    set: (key, value) => {
      if (userId !== undefined) entriesRef.current.set(`${userId}:${key}`, value);
    },
  }), [userId]);

  return <CacheContext value={cache}>{children}</CacheContext>;
};

export const useCache = () => useContext(CacheContext);
