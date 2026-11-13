import { useEffect, useState } from "react";
import { redirectToRails } from "@services";
import COPY from "./SettingsPage.json";

const REDIRECT_SECONDS = 3;

export const RedirectCountdown = () => {
  const [seconds, setSeconds] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    if (seconds <= 0) {
      redirectToRails();
      return;
    }
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return (
    <>
      {COPY.OPTED_OUT} <span aria-hidden="true">({seconds})</span>
    </>
  );
};
