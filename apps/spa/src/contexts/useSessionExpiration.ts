import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router";
import { destroySession } from "@services";
import { useSetSession } from "./SessionProvider";
import { useToasts } from "./ToastProvider/ToastProvider";
import SESSION_COPY from "./SessionExpiration.json";

export const useSessionExpiration = () => {
  const setSession = useSetSession();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const { addToast } = useToasts();

  return useCallback(() => {
    void destroySession().catch(() => { });
    setSession(null);
    navigate("/", { replace: true, state: { returnTo: pathname + search + hash } });
    addToast("info", SESSION_COPY.EXPIRED);
  }, [setSession, navigate, pathname, search, hash, addToast]);
};