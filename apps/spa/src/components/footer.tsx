import { useMetadata } from "@contexts";
import { getVersion, getBuildDate } from "@services";

import { Link } from "@components/link";
import { NasaMeatball } from "@components/nasa-meatball";

export const Footer = () => {
  const { branchName, responsibleOfficial } = useMetadata();
  const version = getVersion();
  const buildDate = getBuildDate();

  return (
    <footer className={classes.footer}>
      <div className="shrink-0">
        <NasaMeatball className="size-16" />
      </div>
      <div className={classes.metadata}>
        <span>
          NASA Responsible Official: <strong>{responsibleOfficial}</strong>
        </span>
        <span>{branchName}</span>
        <span>
          CoReview · Version: {version} · {buildDate}
        </span>
      </div>
      <div className="shrink-0 whitespace-nowrap">
        <Link to="/changelog">Change Log</Link>
      </div>
    </footer>
  );
};

const classes = {
  footer: [
    "border-t",
    "p-4",
    "mt-4",
    "text-left",
    "text-sm",
    "flex",
    "flex-row",
    "items-center",
    "justify-center",
    "gap-6",
    "font-medium",
  ].join(" "),
  metadata: ["flex", "flex-col", "grow", "min-w-0", "max-w-2xl"].join(" "),
};
