import { SessionProvider, MetadataProvider, ToastProvider } from "@contexts";

interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders = ({ children }: AppProvidersProps) => (
    <SessionProvider>
      <MetadataProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </MetadataProvider>
    </SessionProvider>
);
