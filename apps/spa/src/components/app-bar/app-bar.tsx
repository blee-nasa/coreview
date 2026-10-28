import { useState } from "react";
import { Menu } from "lucide-react";

import { useMetadata } from "@contexts";
import { AppDrawer } from "@components/app-drawer";

export function AppBar() {
  const { branchNameShort } = useMetadata();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className={classes.header}>
        <button
          type="button"
          className={classes.button}
          aria-expanded={drawerOpen}
          aria-controls="app-drawer"
          aria-haspopup="dialog"
          title="Open navigation"
          onClick={() => setDrawerOpen(!drawerOpen)}
        >
          <Menu className="size-5" aria-hidden="true" />
          CoReview · {branchNameShort}
        </button>
      </header>
      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}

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
  ].join(" "),
  button: ["flex", "items-center", "gap-3", "cursor-pointer"].join(" "),
};
