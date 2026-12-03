import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@monoform-ui/react/core";
import "@monoform-ui/react/core.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider initialMode="system">
      <App />
    </ThemeProvider>
  </StrictMode>,
);
