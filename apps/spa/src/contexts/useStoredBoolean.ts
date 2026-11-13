import { useEffect, useState } from "react";

export const useStoredBoolean = (key: string) => {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Storage can be unavailable (e.g. blocked); the value still works for this visit.
    }
  }, [key, value]);

  return [value, setValue] as const;
};
