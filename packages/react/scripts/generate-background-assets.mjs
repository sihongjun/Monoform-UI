import fs from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "..");
const destination = resolve(root, "src/assets/backgrounds");
const presets = ["orbital-field", "monolith-field", "signal-lattice", "optical-fog"];
const themes = ["dark", "light"];
const sizes = {
  desktop: { width: 1600, height: 1000 },
  mobile: { width: 900, height: 1200 },
};

const palettes = {
  dark: {
    background: "#0d0f12",
    backgroundAlt: "#191b1f",
    ink: "#f0f3f5",
    line: "#d9e0e6",
    muted: "#8f989f",
    accent: "#55cfff",
    accentSoft: "#8ee6ff",
    violet: "#b7b3c9",
    metalLight: "#f5f7f9",
    metalMid: "#727b85",
    metalDark: "#111419",
    shadow: "#020304",
  },
  light: {
    background: "#f4f4f1",
    backgroundAlt: "#ffffff",
    ink: "#11151a",
    line: "#151b22",
    muted: "#626970",
    accent: "#0073e5",
    accentSoft: "#7bb7d9",
    violet: "#8d82a0",
    metalLight: "#ffffff",
    metalMid: "#7a838d",
    metalDark: "#171b21",
    shadow: "#56616b",
  },
};

function hash(index, salt = 0) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function gridPattern(theme) {
  const palette = palettes[theme];
  return `
    <pattern id="micro-grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="${palette.line}" stroke-opacity="${
        theme === "dark" ? "0.045" : "0.035"
      }"/>
    </pattern>
    <mask id="grid-fade">
      <rect width="1600" height="1000" fill="url(#grid-mask)"/>
    </mask>
    <radialGradient id="grid-mask" cx="0.5" cy="0.45" r="0.72">
      <stop offset="0.2" stop-color="white" stop-opacity="0.9"/>
      <stop offset="0.72" stop-color="white" stop-opacity="0.34"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>`;
}

function orbitalDots(theme) {
  const palette = palettes[theme];
  const points = [];
  const count = 420;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * index;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    const perspective = 1.45 / (1.45 + z * 0.38);
    const px = 800 + x * 238 * perspective;
    const py = 470 + y * 238 * perspective;
    const depth = (1 - z) / 2;
    const opacity = 0.18 + depth * 0.72;
    const size = 0.75 + depth * 1.65;
    points.push(
      `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${size.toFixed(
        2,
      )}" fill="${palette.ink}" opacity="${opacity.toFixed(2)}"/>`,
    );
  }
  return points.join("");
}

function orbitalField(theme) {
  const p = palettes[theme];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.background}"/>
        <stop offset="0.56" stop-color="${p.backgroundAlt}"/>
        <stop offset="1" stop-color="${p.background}"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.52" cy="0.44" r="0.5">
        <stop offset="0" stop-color="${p.metalLight}" stop-opacity="${
          theme === "dark" ? "0.3" : "0.74"
        }"/>
        <stop offset="0.3" stop-color="${p.accent}" stop-opacity="${
          theme === "dark" ? "0.11" : "0.09"
        }"/>
        <stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="orbit" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${p.ink}" stop-opacity="0"/>
        <stop offset="0.36" stop-color="${p.ink}" stop-opacity="${
          theme === "dark" ? "0.72" : "0.48"
        }"/>
        <stop offset="0.68" stop-color="${p.accent}" stop-opacity="0.6"/>
        <stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
      </linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="28"/></filter>
      ${gridPattern(theme)}
    </defs>
    <rect width="1600" height="1000" fill="url(#bg)"/>
    <rect width="1600" height="1000" fill="url(#micro-grid)" mask="url(#grid-fade)"/>
    <ellipse cx="810" cy="492" rx="610" ry="470" fill="url(#glow)" opacity="0.82"/>
    <ellipse cx="800" cy="728" rx="390" ry="72" fill="${p.shadow}" opacity="${
      theme === "dark" ? "0.54" : "0.13"
    }" filter="url(#blur)"/>
    <g transform="translate(800 470) rotate(-14)">
      <ellipse rx="452" ry="150" fill="none" stroke="url(#orbit)" stroke-width="2"/>
      <ellipse rx="352" ry="112" fill="none" stroke="url(#orbit)" stroke-width="1.1" opacity="0.7"/>
      <ellipse rx="270" ry="78" fill="none" stroke="url(#orbit)" stroke-width="0.8" opacity="0.45"/>
    </g>
    <g>${orbitalDots(theme)}</g>
    <circle cx="800" cy="470" r="242" fill="none" stroke="${p.ink}" stroke-opacity="${
      theme === "dark" ? "0.11" : "0.16"
    }"/>
    <path d="M142 206h224M1234 786h224M142 198v16M1458 778v16" stroke="${
      p.line
    }" stroke-opacity="${theme === "dark" ? "0.2" : "0.13"}"/>
    <g fill="${p.ink}" opacity="${theme === "dark" ? "0.58" : "0.35"}">
      <circle cx="314" cy="180" r="2.2"/><circle cx="1288" cy="246" r="1.6"/>
      <circle cx="1388" cy="684" r="2"/><circle cx="256" cy="792" r="1.5"/>
    </g>
  </svg>`;
}

function monolithField(theme) {
  const p = palettes[theme];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
    <defs>
      <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.backgroundAlt}"/>
        <stop offset="0.55" stop-color="${p.background}"/>
        <stop offset="1" stop-color="${theme === "dark" ? "#202328" : "#dfe2df"}"/>
      </linearGradient>
      <linearGradient id="metal" x1="0.08" y1="0" x2="0.92" y2="1">
        <stop offset="0" stop-color="${p.metalLight}"/>
        <stop offset="0.15" stop-color="${p.metalMid}"/>
        <stop offset="0.43" stop-color="${p.metalDark}"/>
        <stop offset="0.68" stop-color="${theme === "dark" ? "#252a31" : "#aab0b5"}"/>
        <stop offset="1" stop-color="${p.metalLight}"/>
      </linearGradient>
      <linearGradient id="refraction" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.accentSoft}"/>
        <stop offset="0.52" stop-color="${p.accent}"/>
        <stop offset="1" stop-color="${p.violet}"/>
      </linearGradient>
      <radialGradient id="light" cx="0.44" cy="0.34" r="0.52">
        <stop offset="0" stop-color="${p.backgroundAlt}" stop-opacity="${
          theme === "dark" ? "0.16" : "0.94"
        }"/>
        <stop offset="1" stop-color="${p.backgroundAlt}" stop-opacity="0"/>
      </radialGradient>
      <filter id="shadow"><feGaussianBlur stdDeviation="24"/></filter>
      ${gridPattern(theme)}
    </defs>
    <rect width="1600" height="1000" fill="url(#paper)"/>
    <rect width="1600" height="1000" fill="url(#micro-grid)" mask="url(#grid-fade)"/>
    <ellipse cx="824" cy="390" rx="700" ry="520" fill="url(#light)"/>
    <ellipse cx="826" cy="796" rx="500" ry="76" fill="${p.shadow}" opacity="${
      theme === "dark" ? "0.35" : "0.18"
    }" filter="url(#shadow)"/>
    <g>
      <path d="M430 798 556 236l548-96 146 548-550 158Z" fill="${p.shadow}" opacity="0.15" transform="translate(18 24)" filter="url(#shadow)"/>
      <path d="M430 798 556 236l548-96 146 548-550 158Z" fill="url(#metal)"/>
      <path d="M676 804 786 286" stroke="url(#refraction)" stroke-width="76" opacity="0.56"/>
      <path d="M920 750 1034 242" stroke="${p.metalLight}" stroke-width="2" opacity="0.34"/>
      <path d="M508 686 1098 500" stroke="${p.metalLight}" stroke-width="1.2" opacity="0.2"/>
      <path d="M738 890 888 70" stroke="${p.metalDark}" stroke-width="15" opacity="0.45"/>
      <path d="M556 236l548-96 146 549" fill="none" stroke="${p.metalLight}" stroke-opacity="0.7" stroke-width="2"/>
      <path d="M1104 140l146 549-550 158" fill="none" stroke="${p.metalDark}" stroke-opacity="0.42" stroke-width="2"/>
    </g>
    <g transform="translate(120 152)" fill="none" stroke="${p.line}" stroke-opacity="${
      theme === "dark" ? "0.28" : "0.2"
    }">
      <circle r="27"/><circle r="4" fill="${p.accent}" stroke="none"/><path d="M46 0h132"/>
    </g>
    <g transform="translate(1320 728)" fill="none" stroke="${p.line}" stroke-opacity="${
      theme === "dark" ? "0.22" : "0.15"
    }">
      <path d="M-122 0h172M0-122v172"/><circle r="8" fill="${p.accent}" stroke="none"/>
    </g>
  </svg>`;
}

function latticeLines(theme) {
  const p = palettes[theme];
  const lines = [];
  const nodes = [];
  const rows = 10;
  const columns = 14;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const x = 165 + column * 98 + (row % 2) * 32 + hash(index, 2) * 8;
      const y = 145 + row * 74 + hash(index, 5) * 8;
      if (column < columns - 1) {
        lines.push(
          `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${(x + 98).toFixed(
            1,
          )} ${(y - 10).toFixed(1)}"/>`,
        );
      }
      if (row < rows - 1) {
        lines.push(
          `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${(x + 32).toFixed(
            1,
          )} ${(y + 74).toFixed(1)}"/>`,
        );
      }
      if (hash(index, 11) > 0.62) {
        nodes.push(
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(
            1.2 +
            hash(index, 9) * 2
          ).toFixed(1)}" fill="${
            hash(index, 7) > 0.84 ? p.accent : p.ink
          }" opacity="${(0.2 + hash(index, 3) * 0.58).toFixed(2)}"/>`,
        );
      }
    }
  }
  return `<g fill="none" stroke="${p.line}" stroke-opacity="${
    theme === "dark" ? "0.14" : "0.11"
  }" stroke-width="1">${lines.join("")}</g><g>${nodes.join("")}</g>`;
}

function signalLattice(theme) {
  const p = palettes[theme];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.background}"/>
        <stop offset="1" stop-color="${p.backgroundAlt}"/>
      </linearGradient>
      <radialGradient id="focus" cx="0.5" cy="0.52" r="0.56">
        <stop offset="0" stop-color="${p.accent}" stop-opacity="${
          theme === "dark" ? "0.11" : "0.07"
        }"/>
        <stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="scan" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${p.accent}" stop-opacity="0"/>
        <stop offset="0.5" stop-color="${p.accentSoft}" stop-opacity="0.68"/>
        <stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
      </linearGradient>
      ${gridPattern(theme)}
    </defs>
    <rect width="1600" height="1000" fill="url(#bg)"/>
    <rect width="1600" height="1000" fill="url(#micro-grid)" mask="url(#grid-fade)"/>
    <rect width="1600" height="1000" fill="url(#focus)"/>
    ${latticeLines(theme)}
    <rect x="250" y="438" width="1100" height="108" rx="54" fill="${p.backgroundAlt}" opacity="${
      theme === "dark" ? "0.68" : "0.82"
    }"/>
    <rect x="268" y="456" width="1064" height="1" fill="url(#scan)" opacity="0.8"/>
    <rect x="268" y="526" width="1064" height="1" fill="url(#scan)" opacity="0.5"/>
    <circle cx="800" cy="492" r="26" fill="${p.backgroundAlt}" stroke="${p.accent}" stroke-opacity="0.42"/>
    <circle cx="800" cy="492" r="7" fill="${p.accent}"/>
    <path d="M132 150h260M1208 852h260M132 142v16M1468 844v16" stroke="${
      p.line
    }" stroke-opacity="${theme === "dark" ? "0.2" : "0.14"}"/>
  </svg>`;
}

function opticalFog(theme) {
  const p = palettes[theme];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.background}"/>
        <stop offset="0.48" stop-color="${p.backgroundAlt}"/>
        <stop offset="1" stop-color="${p.background}"/>
      </linearGradient>
      <radialGradient id="fog-a">
        <stop offset="0" stop-color="${p.metalLight}" stop-opacity="${
          theme === "dark" ? "0.16" : "0.82"
        }"/>
        <stop offset="1" stop-color="${p.metalLight}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="fog-b">
        <stop offset="0" stop-color="${p.accent}" stop-opacity="${
          theme === "dark" ? "0.12" : "0.08"
        }"/>
        <stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.metalLight}" stop-opacity="0"/>
        <stop offset="0.46" stop-color="${p.metalLight}" stop-opacity="${
          theme === "dark" ? "0.12" : "0.5"
        }"/>
        <stop offset="0.52" stop-color="${p.accentSoft}" stop-opacity="0.1"/>
        <stop offset="1" stop-color="${p.metalLight}" stop-opacity="0"/>
      </linearGradient>
      <filter id="fog-blur"><feGaussianBlur stdDeviation="46"/></filter>
      <filter id="noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="7"/>
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncA type="table" tableValues="0 0.055"/></feComponentTransfer>
      </filter>
      ${gridPattern(theme)}
    </defs>
    <rect width="1600" height="1000" fill="url(#bg)"/>
    <ellipse cx="430" cy="270" rx="520" ry="390" fill="url(#fog-a)" filter="url(#fog-blur)"/>
    <ellipse cx="1210" cy="750" rx="560" ry="430" fill="url(#fog-b)" filter="url(#fog-blur)"/>
    <rect width="1600" height="1000" fill="url(#micro-grid)" mask="url(#grid-fade)" opacity="0.7"/>
    <path d="M-90 832 614 66l346 228L256 1060Z" fill="url(#glass)" opacity="0.62"/>
    <path d="M1120-40 1670 292 1288 922 750 584Z" fill="url(#glass)" opacity="0.34"/>
    <path d="M216 790 1434 214" stroke="${p.metalLight}" stroke-opacity="${
      theme === "dark" ? "0.15" : "0.36"
    }" stroke-width="1"/>
    <circle cx="800" cy="500" r="180" fill="none" stroke="${p.line}" stroke-opacity="${
      theme === "dark" ? "0.08" : "0.07"
    }"/>
    <rect width="1600" height="1000" filter="url(#noise)" opacity="${
      theme === "dark" ? "0.62" : "0.46"
    }"/>
  </svg>`;
}

const generators = {
  "orbital-field": orbitalField,
  "monolith-field": monolithField,
  "signal-lattice": signalLattice,
  "optical-fog": opticalFog,
};

await fs.mkdir(destination, { recursive: true });

for (const preset of presets) {
  for (const theme of themes) {
    const svg = generators[preset](theme);
    const source = resolve(destination, `${preset}-${theme}.svg`);
    const normalizedSvg = `${svg
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")}\n`;
    await fs.writeFile(source, normalizedSvg);
    const buffer = Buffer.from(svg);

    for (const [sizeName, size] of Object.entries(sizes)) {
      const pipeline = sharp(buffer, { density: 144 }).resize({
        ...size,
        fit: "cover",
        position: "centre",
      });
      await Promise.all([
        pipeline
          .clone()
          .webp({ quality: 82, smartSubsample: true })
          .toFile(resolve(destination, `${preset}-${theme}-${sizeName}.webp`)),
        pipeline
          .clone()
          .avif({ quality: 56, effort: 5 })
          .toFile(resolve(destination, `${preset}-${theme}-${sizeName}.avif`)),
      ]);
    }
  }
}

console.log(`Generated ${presets.length * themes.length} background source sets.`);
