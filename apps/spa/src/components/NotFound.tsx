import { useEffect } from "react";
import { Navigate } from "react-router";
import { useToasts } from "@contexts";

const NOT_FOUND_MESSAGE = "Page not found.";

export const NotFound = () => {
  const { addToast } = useToasts();
  useEffect(() => {
    addToast("error", NOT_FOUND_MESSAGE);
  }, [addToast]);
  return <Navigate to="/" replace />;
};
