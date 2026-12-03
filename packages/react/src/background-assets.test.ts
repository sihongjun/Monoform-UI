import fs from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const presets = ["orbital-field", "monolith-field", "signal-lattice", "optical-fog"];
const themes = ["dark", "light"];
const sizes = {
  desktop: { width: 1600, height: 1000 },
  mobile: { width: 900, height: 1200 },
};
const directory = resolve(import.meta.dirname, "assets/backgrounds");

describe("background asset set", () => {
  it("publishes complete responsive AVIF and WebP variants within budget", async () => {
    for (const preset of presets) {
      for (const theme of themes) {
        for (const [sizeName, expected] of Object.entries(sizes)) {
          for (const extension of ["avif", "webp"]) {
            const file = resolve(
              directory,
              `${preset}-${theme}-${sizeName}.${extension}`,
            );
            const [stat, metadata] = await Promise.all([
              fs.stat(file),
              sharp(file).metadata(),
            ]);
            expect(stat.size, file).toBeLessThanOrEqual(160 * 1024);
            expect(metadata.width, file).toBe(expected.width);
            expect(metadata.height, file).toBe(expected.height);
          }
        }

        const source = resolve(directory, `${preset}-${theme}.svg`);
        const sourceStat = await fs.stat(source);
        expect(sourceStat.size, source).toBeLessThanOrEqual(48 * 1024);
      }
    }
  });
});
