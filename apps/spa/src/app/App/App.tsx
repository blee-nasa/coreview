import "./App.css";
import { useState } from "react";
import { BrowserRouter } from "react-router";
import { rootPath } from "@services";
import { Footer } from "@components/Footer";
import { AppBar } from "@components/AppBar";
import { AppProviders } from "../AppProviders";
import { AppRoutes } from "../AppRoutes";
import { Card } from "@components/Card";
export const App = () => {

  const [loggingOut, setLoggingOut] = useState(false);

  return (
    <AppProviders>
      <BrowserRouter basename={`${rootPath()}_`}>
        <div className="App">
          <div className="shell" inert={loggingOut} aria-busy={loggingOut}>
            <AppBar onLoggingOutChange={setLoggingOut} />
            <main className="main">
              <AppRoutes />
            </main>
            <Footer />
          </div>
          {loggingOut && (
            <div role="status" aria-live="polite" className={"logoutOverlay"}>
              <Card>
                Logging out...
              </Card>
            </div>
          )}
        </div>
      </BrowserRouter>
    </AppProviders>
  );
};
