import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const workspace = path.resolve(import.meta.dirname, "..");
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "monoform-pack-"));
const optionalPeers = [
  "@tanstack/react-table@^8.21.3",
  "@tanstack/react-virtual@^3.14.26",
  "border-beam@^1.4.1",
  "bot-avatars@^0.2.2",
  "img-fx@^0.5.1",
  "metal-fx@1.0.4",
  "thinking-orbs@^0.3.2",
  "three@^0.187.0",
  "voice-glow@^0.3.0",
  "voice-ring@^0.2.0",
];

function run(command, args, cwd = temporary) {
  return execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: "pipe",
    env: { ...process.env, CI: "1" },
  });
}

try {
  run(
    "pnpm",
    ["--filter", "@monoform-ui/react", "pack", "--pack-destination", temporary],
    workspace,
  );
  const tarball = (await fs.readdir(temporary)).find((file) => file.endsWith(".tgz"));
  if (!tarball) throw new Error("Package tarball was not created.");

  await fs.writeFile(
    path.join(temporary, "package.json"),
    JSON.stringify(
      {
        name: "monoform-pack-smoke",
        private: true,
        type: "module",
        dependencies: {},
        devDependencies: {},
      },
      null,
      2,
    ),
  );

  run("pnpm", [
    "add",
    `./${tarball}`,
    "react@19.3.1",
    "react-dom@19.3.1",
    "@types/react@19.3.0",
    "@types/react-dom@19.3.0",
    "typescript@5.9.2",
  ]);

  await fs.writeFile(
    path.join(temporary, "core-only.mjs"),
    `import { Button, Select, StatusToastStack, ThemeProvider } from "@monoform-ui/react/core";
if ([Button, Select, StatusToastStack, ThemeProvider].some((value) => !value)) {
  throw new Error("Core entry requires optional data or visual dependencies.");
}
`,
  );
  await fs.writeFile(
    path.join(temporary, "core-consumer.tsx"),
    `import { Button, Select, StatusToastStack, ThemeProvider } from "@monoform-ui/react/core";

export function CoreConsumer() {
  return (
    <ThemeProvider>
      <Select aria-label="Status" options={[{ value: "ready", label: "Ready" }]} />
      <StatusToastStack
        items={[{ id: "saved", tone: "success", title: "Saved", duration: Infinity }]}
      />
      <Button>Save</Button>
    </ThemeProvider>
  );
}
`,
  );
  await fs.writeFile(
    path.join(temporary, "tsconfig.core.json"),
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["core-consumer.tsx"],
      },
      null,
      2,
    ),
  );

  run("node", ["core-only.mjs"]);
  run("pnpm", ["exec", "tsc", "-p", "tsconfig.core.json"]);

  run("pnpm", ["add", ...optionalPeers]);

  await fs.writeFile(
    path.join(temporary, "index.mjs"),
    `import { Button } from "@monoform-ui/react/core";
import { AgentInput } from "@monoform-ui/react/ai";
import { DataGrid } from "@monoform-ui/react/data";
import { ImageGeneration, ThinkingOrbStatus } from "@monoform-ui/react/effects";
import {
  Backdrop,
  MediaBackdrop,
  Surface,
  backgroundAssets,
} from "@monoform-ui/react/backgrounds";
import { componentCatalog } from "@monoform-ui/react/catalog";
if (
  [Button, AgentInput, DataGrid, ImageGeneration, ThinkingOrbStatus, Backdrop, Surface, MediaBackdrop].some(
    (value) => !value,
  )
) {
  throw new Error("ESM subpath exports are unavailable.");
}
if (!backgroundAssets["orbital-field"].dark.webp.desktop.includes(".webp")) {
  throw new Error("Background asset URLs are unavailable.");
}
if (!componentCatalog.length) throw new Error("Catalog metadata is missing.");
`,
  );
  await fs.writeFile(
    path.join(temporary, "index.cjs"),
    `const { Button } = require("@monoform-ui/react/core");
const { ImageGeneration, ThinkingOrbStatus } = require("@monoform-ui/react/effects");
const { Backdrop, MediaBackdrop, Surface } = require("@monoform-ui/react/backgrounds");
if (
  typeof Button !== "object" ||
  typeof ImageGeneration !== "object" ||
  typeof ThinkingOrbStatus !== "object" ||
  typeof Backdrop !== "object" ||
  typeof MediaBackdrop !== "object" ||
  typeof Surface !== "object"
) {
  throw new Error("CJS subpath exports are unavailable.");
}
`,
  );
  await fs.writeFile(
    path.join(temporary, "consumer.tsx"),
    `import { Button, ThemeProvider, useLocale } from "@monoform-ui/react/core";
import { AgentInput } from "@monoform-ui/react/ai";
import {
  ImageGeneration,
  ThinkingOrbStatus,
  type ImageGenerationHandle,
} from "@monoform-ui/react/effects";
import {
  Backdrop,
  MediaBackdrop,
  Surface,
  type BackgroundPreset,
} from "@monoform-ui/react/backgrounds";
import { componentCatalog, type ComponentMaturity } from "@monoform-ui/react/catalog";

export function Consumer() {
  const locale = useLocale();
  const maturity: ComponentMaturity = componentCatalog[0].maturity;
  const handle = null as ImageGenerationHandle | null;
  void handle;
  return (
    <ThemeProvider locale={locale.locale}>
      <Button>Save</Button>
      <AgentInput models={[{ value: "gpt-5", label: "GPT-5" }]} onSubmit={() => undefined} />
      <ImageGeneration images={["/image.svg"]}>{null}</ImageGeneration>
      <ThinkingOrbStatus state="searching" size={20} elapsed="2s" />
      <Backdrop preset={"grid" satisfies BackgroundPreset} />
      <Surface preset="glass">Surface</Surface>
      <MediaBackdrop preset="signal-lattice">Media</MediaBackdrop>
      <span>{maturity}</span>
    </ThemeProvider>
  );
}
`,
  );
  await fs.writeFile(
    path.join(temporary, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ["consumer.tsx"],
      },
      null,
      2,
    ),
  );

  run("node", ["index.mjs"]);
  run("node", ["index.cjs"]);
  run("pnpm", ["exec", "tsc", "-p", "tsconfig.json"]);

  const installed = path.join(temporary, "node_modules", "@monoform-ui", "react", "dist");
  for (const file of [
    "styles.css",
    "core.css",
    "effects.css",
    "backgrounds.css",
    "core.d.ts",
    "effects.d.ts",
    "backgrounds.d.ts",
  ]) {
    await fs.access(path.join(installed, file));
  }

  const react18 = await fs.mkdtemp(path.join(os.tmpdir(), "monoform-react18-"));
  try {
    await fs.writeFile(
      path.join(react18, "package.json"),
      JSON.stringify(
        {
          name: "monoform-react18-smoke",
          private: true,
          type: "module",
          dependencies: {},
        },
        null,
        2,
      ),
    );
    run(
      "pnpm",
      [
        "add",
        path.join(temporary, tarball),
        "react@18.2.0",
        "react-dom@18.2.0",
        ...optionalPeers,
      ],
      react18,
    );
    await fs.writeFile(
      path.join(react18, "ssr.mjs"),
      `import React from "react";
import { renderToString } from "react-dom/server";
import { Button, ThemeProvider } from "@monoform-ui/react/core";
import { AgentInput } from "@monoform-ui/react/ai";
import { DataGrid } from "@monoform-ui/react/data";
import { ImageGeneration } from "@monoform-ui/react/effects";

const html = renderToString(
  React.createElement(
    ThemeProvider,
    { locale: "zh-CN" },
    React.createElement(Button, null, "保存"),
    React.createElement(AgentInput, {
      models: [{ value: "gpt-5", label: "GPT-5" }],
      onSubmit: () => undefined
    }),
    React.createElement(DataGrid, {
      data: [{ id: "1", name: "运行记录" }],
      columns: [{ accessorKey: "name", header: "名称" }],
      "aria-label": "运行记录"
    }),
    React.createElement(
      ImageGeneration,
      { images: ["/preview.svg"] },
      React.createElement("img", { src: "/preview.svg", alt: "预览" })
    )
  )
);
if (!html.includes("保存") || !html.includes("运行记录")) {
  throw new Error("React 18 SSR smoke failed.");
}
`,
    );
    run("node", ["ssr.mjs"], react18);
  } finally {
    await fs.rm(react18, { recursive: true, force: true });
  }

  console.log("Package smoke test passed.");
} finally {
  await fs.rm(temporary, { recursive: true, force: true });
}
