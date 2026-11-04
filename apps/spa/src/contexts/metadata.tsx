import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getMetadata, type Metadata } from "@services";
import { Card } from "@components/card";

const MetadataContext = createContext<Metadata>({} as Metadata);

export const MetadataProvider = ({ children }: { children: ReactNode }) => {
  const [metadata, setMetadata] = useState<Metadata>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getMetadata()
      .then(setMetadata)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <div className={classes.error}>
        <Card role="alert">CoReview is unavailable right now. Please try again later.</Card>
      </div>
    );
  }

  if (!metadata) return null;
  return <MetadataContext value={metadata}>{children}</MetadataContext>;
};

export function useMetadata() {
  return useContext(MetadataContext);
}

const classes = {
  error: ["flex", "items-center", "justify-center", "min-h-screen"].join(" "),
};
