import "./AppBar.css";
import { useEffect, useRef, useState } from "react";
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
  const [headerHidden, setHeaderHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const user = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => {
      setHeaderHidden(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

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
      <header ref={headerRef} className={"AppBar"}>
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
        <button
          type="button"
          className={["floatingButton", headerHidden ? "visible" : ""].filter(Boolean).join(" ")}
          aria-label="Open navigation"
          aria-expanded={drawerOpen}
          aria-controls="app-drawer"
          aria-haspopup="dialog"
          aria-hidden={!headerHidden}
          inert={!headerHidden}
          title="Open navigation"
          disabled={user === undefined}
          onClick={handleButtonClick}
        >
          <AppIcon />
        </button>
      </header>
      <AppDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onLoggingOutChange={onLoggingOutChange}
      />
    </>
  );
};
