import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ["src"],
      exclude: ["src/**/*.test.ts", "src/**/*.test.tsx", "src/test/**"],
      insertTypesEntry: true,
    }),
  ],
  build: {
    assetsInlineLimit: 0,
    assetsDir: "assets/backgrounds",
    lib: {
      entry: {
        index: resolve(import.meta.dirname, "src/index.ts"),
        core: resolve(import.meta.dirname, "src/core.ts"),
        ai: resolve(import.meta.dirname, "src/ai.ts"),
        data: resolve(import.meta.dirname, "src/data.ts"),
        charts: resolve(import.meta.dirname, "src/charts-entry.ts"),
        effects: resolve(import.meta.dirname, "src/effects.ts"),
        backgrounds: resolve(import.meta.dirname, "src/backgrounds.tsx"),
        catalog: resolve(import.meta.dirname, "src/catalog.ts"),
      },
      formats: ["es", "cjs"],
      fileName: (format, entryName) =>
        format === "es" ? `${entryName}.js` : `${entryName}.cjs`,
    },
    rollupOptions: {
      output: {
        assetFileNames: "assets/backgrounds/[name][extname]",
      },
      external: [
        /^react($|\/)/,
        /^react-dom($|\/)/,
        /^@radix-ui\//,
        /^@tanstack\//,
        /^(border-beam|thinking-orbs|voice-glow|voice-ring|bot-avatars|metal-fx)(\/|$)/,
        /^(img-fx|three)(\/|$)/,
        "class-variance-authority",
        "clsx",
        "lucide-react",
      ],
    },
    sourcemap: true,
  },
});
