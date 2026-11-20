import "./MetadataProvider.css";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { getMetadata, type Metadata } from "@services";
import { Card } from "@components/Card";
import { useSession } from "../SessionProvider";
const MetadataContext = createContext<Metadata>({} as Metadata);
export const MetadataProvider = ({ children }: {
  children: ReactNode;
}) => {
  const [metadata, setMetadata] = useState<Metadata>();
  const [failed, setFailed] = useState(false);
  const sessionLoading = useSession() === undefined;
  useEffect(() => {
    getMetadata()
      .then(setMetadata)
      .catch(() => setFailed(true));
  }, []);
  if (failed) {
    return (
      <div className="MetadataProvider">
        <Card role="alert">CoReview is unavailable right now. Please try again later.</Card>
      </div>
    );
  }
  if (!metadata || sessionLoading) {
    return (
      <div className="MetadataProvider" role="status" aria-label="Loading CoReview">
        <LoaderCircle className="spinner" size={64} aria-hidden="true" />
      </div>
    );
  }
  return <MetadataContext value={metadata}>{children}</MetadataContext>;
};
export const useMetadata = () => {
  return useContext(MetadataContext);
};
