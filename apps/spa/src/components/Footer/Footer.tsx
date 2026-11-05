import "./Footer.css";
import { useMetadata } from "@contexts";
import { getVersion, getBuildDate } from "@services";
import { Link } from "@components/Link";
import { NasaMeatball } from "@components/NasaMeatball";
export const Footer = () => {
  const { branchName, responsibleOfficial } = useMetadata();
  const version = getVersion();
  const buildDate = getBuildDate();
  return (
    <footer className={"Footer"}>
      <div className="logo">
        <NasaMeatball className="meatball" />
      </div>
      <div className={"metadata"}>
        <span>
          NASA Responsible Official: <strong>{responsibleOfficial}</strong>
        </span>
        <span>{branchName}</span>
        <span>
          CoReview · Version: {version} · {buildDate}
        </span>
      </div>
      <div className="links">
        <Link to="/changelog">Change Log</Link>
      </div>
    </footer>
  );
};
