import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import { AppProviders } from "./app/AppProviders";
import { consumePairingTarget, startPairingLinkInbox } from "./app/pairingAttempt";
import "./tailwind.css";

// Read once before the first render, so StrictMode never reads the pairing link or target twice.
startPairingLinkInbox(import.meta.env.VITE_QR_PAIRING === "1");
consumePairingTarget();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>,
);
