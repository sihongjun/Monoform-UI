import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: "@monoform-ui/react/catalog",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/catalog.ts"),
      },
      {
        find: "@monoform-ui/react/core",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/core.ts"),
      },
      {
        find: "@monoform-ui/react/ai",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/ai.ts"),
      },
      {
        find: "@monoform-ui/react/data",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/data.ts"),
      },
      {
        find: "@monoform-ui/react/charts",
        replacement: resolve(
          import.meta.dirname,
          "../../packages/react/src/charts-entry.ts",
        ),
      },
      {
        find: "@monoform-ui/react",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/index.ts"),
      },
    ],
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["../../packages/react/src/test/setup.ts"],
  },
});
