import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getMetadata, type Metadata } from "@services";

const MetadataContext = createContext<Metadata>({} as Metadata);

export function MetadataProvider({ children }: { children: ReactNode }) {
  const [metadata, setMetadata] = useState<Metadata>();

  useEffect(() => {
    getMetadata().then(setMetadata);
  }, []);

  if (!metadata) return null;
  return <MetadataContext value={metadata}>{children}</MetadataContext>;
}

export function useMetadata() {
  return useContext(MetadataContext);
}
