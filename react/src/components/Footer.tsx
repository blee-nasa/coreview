import React from "react";

import { Img } from "./Img";
import { ApplicationService } from "../api/Application.service";
import { Bullet } from "./Bullet";
import { Mailto } from "./Mailto";
import { Link } from "./Link";

interface FooterProps {
  responsibleOfficial?: Person;
  responsibleDeveloper?: Person;
}

const {
  IMAGES: { NASA_LOGO },
  getAppName,
  getEnv,
  getBuildDate,
  getVersion,
  ROUTES: { CHANGELOG },
} = ApplicationService;

const Footer = ({
  responsibleOfficial,
  responsibleDeveloper,
}: FooterProps) => {

  const NasaLogo = () => (
    <Img
      src={NASA_LOGO}
      alt="NASA Logo"
      width={51}
    />
  )

  const ResponsibleOfficialAndVersion = () => (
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
  )

  const FooterLinks = () => {
    const validDeveloper = responsibleDeveloper && responsibleDeveloper.name?.length && responsibleDeveloper.email?.length;

    return (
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
    )
  }

  return (
    <div className="container d-flex">
      <NasaLogo />
      <ResponsibleOfficialAndVersion />
      <FooterLinks />
    </div>
  );
}

export { Footer }
