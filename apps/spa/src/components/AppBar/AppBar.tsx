import "./AppBar.css";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useMetadata, useSession } from "@contexts";
import { AppDrawer } from "@components/AppDrawer";
import { AppIcon } from "../AppIcon";
interface AppBarProps {
  onLoggingOutChange: (loggingOut: boolean) => void;
}
export const AppBar = ({ onLoggingOutChange }: AppBarProps) => {
  const { branchNameShort } = useMetadata();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const user = useSession();
  const navigate = useNavigate();
  const handleButtonClick = () => {
    if (user === undefined) return;
    if (user === null) {
      navigate("/");
      return;
    }
    setDrawerOpen((open) => !open);
  };
  return (
    <>
      <header className={"AppBar"}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            type="button"
            className={"button"}
            aria-expanded={drawerOpen}
            aria-controls="app-drawer"
            aria-haspopup="dialog"
            title="Open navigation"
            onClick={handleButtonClick}
          >
            <AppIcon />
            <span>CoReview · {branchNameShort}</span>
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
