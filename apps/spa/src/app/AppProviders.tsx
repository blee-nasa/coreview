import { CacheProvider, SessionProvider, MetadataProvider, ToastProvider } from "@contexts";
interface AppProvidersProps {
  children: React.ReactNode;
}
export const AppProviders = ({ children }: AppProvidersProps) => (
  <SessionProvider>
    <CacheProvider>
      <MetadataProvider>
        <ToastProvider>
          {children}
        </ToastProvider>
      </MetadataProvider>
    </CacheProvider>
  </SessionProvider>
);
