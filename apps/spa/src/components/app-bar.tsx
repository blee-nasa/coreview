import { useState } from "react";
import { LogOut, Menu } from "lucide-react";
import { useNavigate } from "react-router";

import { useMetadata, useSession, useSetSession, useToasts } from "@contexts";
import { destroySession, SessionError } from "@services";
import { AppDrawer } from "@components/app-drawer";

export const AppBar = () => {
  const { branchNameShort } = useMetadata();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const user = useSession();
  const setSession = useSetSession();
  const { addToast } = useToasts();
  const navigate = useNavigate();

  async function logOut() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await destroySession();
      setDrawerOpen(false);
      setSession(null);
      navigate("/", { replace: true });
    } catch (error) {
      addToast("error", error instanceof SessionError ? `${error.status}: ${error.message}` : "Could not log out. Check your connection and try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      <header className={classes.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            type="button"
            className={classes.button}
            disabled={!user}
            style={!user ? { opacity: 0.5 } : {}}
            aria-expanded={drawerOpen}
            aria-controls="app-drawer"
            aria-haspopup="dialog"
            title="Open navigation"
            onClick={() => setDrawerOpen(!drawerOpen)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <span>
            CoReview · {branchNameShort}
          </span>
        </div>
        {user && (
          <button type="button" className={classes.button} disabled={loggingOut} onClick={logOut}>
            <LogOut className="size-5" aria-hidden="true" />
            Log Out
          </button>
        )}
      </header>
      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
};

const classes = {
  header: [
    "p-5",
    "mb-4",
    "bg-gray-lightest",
    "font-heading",
    "tracking-wide",
    "text-lg",
    "font-bold",
    "italic",
    "justify-between",
    "flex",
  ].join(" "),
  button: ["flex", "items-center", "gap-3", "cursor-pointer"].join(" "),
};
