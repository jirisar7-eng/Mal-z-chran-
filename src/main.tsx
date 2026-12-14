import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { hideLoadingSplash } from "./lib/loadingSplash";
import "./styles/fonts.css";
import "./styles.css";
import "./styles/scenarios.css";
import "./styles/responsive.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

// Splash se Samem (1.20.1) zmizí po prvním vykreslení aplikace.
requestAnimationFrame(() => hideLoadingSplash());
