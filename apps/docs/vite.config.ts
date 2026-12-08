import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) {
            return "react-vendor";
          }
          if (id.includes("@radix-ui")) return "radix-vendor";
          if (id.includes("lucide-react")) return "icons-vendor";
          if (id.includes("@tanstack")) return "data-vendor";
          if (
            /node_modules\/(three|img-fx|metal-fx|border-beam|thinking-orbs|voice-glow|voice-ring|bot-avatars)\//.test(
              id,
            )
          ) {
            return "effects-vendor";
          }
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: [
      {
        find: "@monoform-ui/react/styles.css",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/styles.css"),
      },
      {
        find: "@monoform-ui/react/core.css",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/styles.css"),
      },
      {
        find: "@monoform-ui/react/charts.css",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/charts.css"),
      },
      {
        find: "@monoform-ui/react/effects.css",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/effects.css"),
      },
      {
        find: "@monoform-ui/react/backgrounds.css",
        replacement: resolve(
          import.meta.dirname,
          "../../packages/react/src/backgrounds.css",
        ),
      },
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
        find: "@monoform-ui/react/effects",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/effects.ts"),
      },
      {
        find: "@monoform-ui/react/backgrounds",
        replacement: resolve(
          import.meta.dirname,
          "../../packages/react/src/backgrounds.tsx",
        ),
      },
      {
        find: "@monoform-ui/react",
        replacement: resolve(import.meta.dirname, "../../packages/react/src/index.ts"),
      },
    ],
  },
});
