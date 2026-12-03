import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: "@monoform-ui/react/core.css",
        replacement: resolve(import.meta.dirname, "../packages/react/src/styles.css"),
      },
      {
        find: "@monoform-ui/react/effects.css",
        replacement: resolve(import.meta.dirname, "../packages/react/src/effects.css"),
      },
      {
        find: "@monoform-ui/react/styles.css",
        replacement: resolve(import.meta.dirname, "../packages/react/src/styles.css"),
      },
      {
        find: "@monoform-ui/react/core",
        replacement: resolve(import.meta.dirname, "../packages/react/src/core.ts"),
      },
      {
        find: "@monoform-ui/react/ai",
        replacement: resolve(import.meta.dirname, "../packages/react/src/ai.ts"),
      },
      {
        find: "@monoform-ui/react/data",
        replacement: resolve(import.meta.dirname, "../packages/react/src/data.ts"),
      },
      {
        find: "@monoform-ui/react/backgrounds.css",
        replacement: resolve(
          import.meta.dirname,
          "../packages/react/src/backgrounds.css",
        ),
      },
      {
        find: "@monoform-ui/react/backgrounds",
        replacement: resolve(
          import.meta.dirname,
          "../packages/react/src/backgrounds.tsx",
        ),
      },
      {
        find: "@monoform-ui/react",
        replacement: resolve(import.meta.dirname, "../packages/react/src/index.ts"),
      },
    ],
  },
});
