import React from "react";
import { Button } from "../Button";
import { getAppName, getEnv, navigateTo, ROUTES } from "@api";
import { Bullet } from "../Bullet";
import { ReactComponent } from "../ReactComponent";

export const Header = ({ className }: { className?: string }) => {
  const appName = getAppName();
  const branchNameShort = getEnv().branchNameShort;

  const handleClick = () => navigateTo(`${ROUTES.ROOT.PATH}_`);

  return (
    <ReactComponent>
      <Button
        className={["btn", className].filter(Boolean).join(" ")}
        onClick={handleClick}
      >
        <span className="fw-bold fst-italic">
          {appName}
          <Bullet />
          {branchNameShort}
        </span>
      </Button>
    </ReactComponent>
  );
};
