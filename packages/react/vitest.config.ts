import { createRequire } from "node:module";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const require = createRequire(import.meta.url);
const react18Aliases =
  process.env.MONOFORM_REACT18 === "1"
    ? [
        { find: /^react$/, replacement: require.resolve("react") },
        {
          find: /^react\/jsx-runtime$/,
          replacement: require.resolve("react/jsx-runtime"),
        },
        {
          find: /^react\/jsx-dev-runtime$/,
          replacement: require.resolve("react/jsx-dev-runtime"),
        },
        { find: /^react-dom$/, replacement: require.resolve("react-dom") },
        { find: /^react-dom\/client$/, replacement: require.resolve("react-dom/client") },
        { find: /^react-dom\/server$/, replacement: require.resolve("react-dom/server") },
        {
          find: /^react-dom\/test-utils$/,
          replacement: require.resolve("react-dom/test-utils"),
        },
      ]
    : [];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: react18Aliases,
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
    testTimeout: 15_000,
    server: {
      deps: {
        inline: [
          /@radix-ui\//,
          /@tanstack\//,
          /@testing-library\/react/,
          /@testing-library\/user-event/,
          /border-beam/,
          /bot-avatars/,
          /thinking-orbs/,
          /voice-glow/,
          /voice-ring/,
        ],
      },
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.ts",
        "src/**/*.test.tsx",
        "src/test/**",
        "src/assets/**",
        "src/vite-env.d.ts",
      ],
      thresholds: {
        statements: 76,
        branches: 67.9,
        functions: 60,
        lines: 76,
      },
    },
  },
});
