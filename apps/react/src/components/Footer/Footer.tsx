import React from "react";

import { IMAGES, ROUTES, getAppName, getEnv, getBuildDate, getVersion } from "@api";

import { Img } from "../Img";
import { Bullet } from "../Bullet";
import { Mailto } from "../Mailto";
import { Link } from "../Link";
import { ReactComponent } from "../ReactComponent";

interface FooterProps {
  responsibleOfficial?: Person;
  responsibleDeveloper?: Person;
  className?: string;
}

const { NASA_LOGO } = IMAGES;
const { CHANGELOG } = ROUTES;

const Footer = ({
  responsibleOfficial,
  responsibleDeveloper,
  className,
}: FooterProps) => {

  const validDeveloper =
    !!responsibleDeveloper?.name?.length &&
    !!responsibleDeveloper?.email?.length;

  return (
    <ReactComponent>
      <div className={["container", "d-flex", className].filter(Boolean).join(" ")}>
        <Img
          src={NASA_LOGO}
          alt="NASA Logo"
          width={51}
        />
        <div className="d-flex flex-column flex-grow-1 ms-3">
          <span>
            NASA Responsible Official:
            {" "}
            <strong>
              <Mailto person={responsibleOfficial} />
            </strong>
            <Bullet />
            {getEnv().branchName}
          </span>
          <span>
            {getAppName()}
            <Bullet />
            {` Version ${getVersion()}`}
            <Bullet />
            {getBuildDate()}
          </span>
        </div>
        <span>
          <Link url={CHANGELOG} text="Change Log" />
          {!validDeveloper ? null : (
            <>
              <Bullet />
              <Mailto
                person={responsibleDeveloper}
                label="Request a Feature"
                subject={`${getAppName()} ${getEnv().branchNameShort} - Feature Request`}
              />
              <Bullet />
              <Mailto
                person={responsibleDeveloper}
                label="Submit Bug Report"
                subject={`${getAppName()} ${getEnv().branchNameShort} - Bug Report`}
              />
            </>
          )}
        </span>
      </div>
    </ReactComponent>
  );
}

export { Footer }
