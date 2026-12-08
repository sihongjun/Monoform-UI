import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider, ToastProvider, TooltipProvider } from "@monoform-ui/react";
import "@monoform-ui/react/core.css";
import "@monoform-ui/react/charts.css";
import "@monoform-ui/react/effects.css";
import "@monoform-ui/react/backgrounds.css";
import { App } from "./App";
import "./demo.css";

const ComponentDoc = lazy(() =>
  import("./ComponentDoc").then((module) => ({ default: module.ComponentDoc })),
);

function DocsRoot() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const match = hash.match(/^#component\/(.+)$/);
  if (match) {
    return (
      <Suspense
        fallback={
          <div className="demo-doc-shell">
            <main className="demo-doc-page">
              <p>正在加载组件文档…</p>
            </main>
          </div>
        }
      >
        <ComponentDoc key={match[1]} name={decodeURIComponent(match[1])} />
      </Suspense>
    );
  }
  return <App />;
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider
    locale="zh-CN"
    initialMode="dark"
    initialDensity="comfortable"
    initialColorScheme="ember"
  >
    <TooltipProvider delayDuration={280}>
      <ToastProvider>
        <DocsRoot />
      </ToastProvider>
    </TooltipProvider>
  </ThemeProvider>,
);
