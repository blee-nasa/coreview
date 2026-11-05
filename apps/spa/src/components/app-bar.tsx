import { useState } from "react";
import { Menu } from "lucide-react";

import { useMetadata, useSession } from "@contexts";
import { AppDrawer } from "@components/app-drawer";

interface AppBarProps {
  onLoggingOutChange: (loggingOut: boolean) => void;
}

export const AppBar = ({ onLoggingOutChange }: AppBarProps) => {
  const { branchNameShort } = useMetadata();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const user = useSession();

  return (
    <>
      <header className={classes.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            type="button"
            className={classes.button}
            disabled={!user}
            style={!user ? { cursor: "default" } : {}}
            aria-expanded={drawerOpen}
            aria-controls="app-drawer"
            aria-haspopup="dialog"
            title="Open navigation"
            onClick={() => setDrawerOpen(!drawerOpen)}
          >
            <Menu className="size-5" aria-hidden="true" style={!user ? { opacity: 0.3 } : {}} />
            <span>
              CoReview · {branchNameShort}
            </span>
          </button>
        </div>
      </header>
      <AppDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onLoggingOutChange={onLoggingOutChange}
      />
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
