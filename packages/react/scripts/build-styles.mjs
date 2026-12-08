import fs from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const source = resolve(root, "src");
const destination = resolve(root, "dist");
const core = await fs.readFile(resolve(source, "styles.css"), "utf8");
const charts = await fs.readFile(resolve(source, "charts.css"), "utf8");
const effects = await fs.readFile(resolve(source, "effects.css"), "utf8");
const backgrounds = await fs.readFile(resolve(source, "backgrounds.css"), "utf8");

await fs.mkdir(destination, { recursive: true });
await Promise.all([
  fs.writeFile(resolve(destination, "core.css"), core),
  fs.writeFile(resolve(destination, "charts.css"), charts),
  fs.writeFile(resolve(destination, "effects.css"), effects),
  fs.writeFile(resolve(destination, "backgrounds.css"), backgrounds),
  fs.writeFile(
    resolve(destination, "styles.css"),
    `${core.trimEnd()}\n\n${charts.trimEnd()}\n\n${backgrounds.trimEnd()}\n\n${effects.trimEnd()}\n`,
  ),
]);
