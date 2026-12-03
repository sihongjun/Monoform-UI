/// <reference path="./asset-url.d.ts" />
import monolithFieldDarkAvifDesktop from "./assets/backgrounds/monolith-field-dark-desktop.avif?url&no-inline";
import monolithFieldDarkAvifMobile from "./assets/backgrounds/monolith-field-dark-mobile.avif?url&no-inline";
import monolithFieldDarkWebpDesktop from "./assets/backgrounds/monolith-field-dark-desktop.webp?url&no-inline";
import monolithFieldDarkWebpMobile from "./assets/backgrounds/monolith-field-dark-mobile.webp?url&no-inline";
import monolithFieldDarkSvg from "./assets/backgrounds/monolith-field-dark.svg?url&no-inline";
import monolithFieldLightAvifDesktop from "./assets/backgrounds/monolith-field-light-desktop.avif?url&no-inline";
import monolithFieldLightAvifMobile from "./assets/backgrounds/monolith-field-light-mobile.avif?url&no-inline";
import monolithFieldLightWebpDesktop from "./assets/backgrounds/monolith-field-light-desktop.webp?url&no-inline";
import monolithFieldLightWebpMobile from "./assets/backgrounds/monolith-field-light-mobile.webp?url&no-inline";
import monolithFieldLightSvg from "./assets/backgrounds/monolith-field-light.svg?url&no-inline";
import opticalFogDarkAvifDesktop from "./assets/backgrounds/optical-fog-dark-desktop.avif?url&no-inline";
import opticalFogDarkAvifMobile from "./assets/backgrounds/optical-fog-dark-mobile.avif?url&no-inline";
import opticalFogDarkWebpDesktop from "./assets/backgrounds/optical-fog-dark-desktop.webp?url&no-inline";
import opticalFogDarkWebpMobile from "./assets/backgrounds/optical-fog-dark-mobile.webp?url&no-inline";
import opticalFogDarkSvg from "./assets/backgrounds/optical-fog-dark.svg?url&no-inline";
import opticalFogLightAvifDesktop from "./assets/backgrounds/optical-fog-light-desktop.avif?url&no-inline";
import opticalFogLightAvifMobile from "./assets/backgrounds/optical-fog-light-mobile.avif?url&no-inline";
import opticalFogLightWebpDesktop from "./assets/backgrounds/optical-fog-light-desktop.webp?url&no-inline";
import opticalFogLightWebpMobile from "./assets/backgrounds/optical-fog-light-mobile.webp?url&no-inline";
import opticalFogLightSvg from "./assets/backgrounds/optical-fog-light.svg?url&no-inline";
import orbitalFieldDarkAvifDesktop from "./assets/backgrounds/orbital-field-dark-desktop.avif?url&no-inline";
import orbitalFieldDarkAvifMobile from "./assets/backgrounds/orbital-field-dark-mobile.avif?url&no-inline";
import orbitalFieldDarkWebpDesktop from "./assets/backgrounds/orbital-field-dark-desktop.webp?url&no-inline";
import orbitalFieldDarkWebpMobile from "./assets/backgrounds/orbital-field-dark-mobile.webp?url&no-inline";
import orbitalFieldDarkSvg from "./assets/backgrounds/orbital-field-dark.svg?url&no-inline";
import orbitalFieldLightAvifDesktop from "./assets/backgrounds/orbital-field-light-desktop.avif?url&no-inline";
import orbitalFieldLightAvifMobile from "./assets/backgrounds/orbital-field-light-mobile.avif?url&no-inline";
import orbitalFieldLightWebpDesktop from "./assets/backgrounds/orbital-field-light-desktop.webp?url&no-inline";
import orbitalFieldLightWebpMobile from "./assets/backgrounds/orbital-field-light-mobile.webp?url&no-inline";
import orbitalFieldLightSvg from "./assets/backgrounds/orbital-field-light.svg?url&no-inline";
import signalLatticeDarkAvifDesktop from "./assets/backgrounds/signal-lattice-dark-desktop.avif?url&no-inline";
import signalLatticeDarkAvifMobile from "./assets/backgrounds/signal-lattice-dark-mobile.avif?url&no-inline";
import signalLatticeDarkWebpDesktop from "./assets/backgrounds/signal-lattice-dark-desktop.webp?url&no-inline";
import signalLatticeDarkWebpMobile from "./assets/backgrounds/signal-lattice-dark-mobile.webp?url&no-inline";
import signalLatticeDarkSvg from "./assets/backgrounds/signal-lattice-dark.svg?url&no-inline";
import signalLatticeLightAvifDesktop from "./assets/backgrounds/signal-lattice-light-desktop.avif?url&no-inline";
import signalLatticeLightAvifMobile from "./assets/backgrounds/signal-lattice-light-mobile.avif?url&no-inline";
import signalLatticeLightWebpDesktop from "./assets/backgrounds/signal-lattice-light-desktop.webp?url&no-inline";
import signalLatticeLightWebpMobile from "./assets/backgrounds/signal-lattice-light-mobile.webp?url&no-inline";
import signalLatticeLightSvg from "./assets/backgrounds/signal-lattice-light.svg?url&no-inline";

export type BackgroundAssetTheme = "dark" | "light";
export type BackgroundAssetSize = "desktop" | "mobile";

export interface BackgroundAssetFormat {
  desktop: string;
  mobile: string;
  source: string;
}

export interface BackgroundAssetSet {
  width: number;
  height: number;
  avif: BackgroundAssetFormat;
  webp: BackgroundAssetFormat;
}

export interface BackgroundAssetCollection {
  dark: BackgroundAssetSet;
  light: BackgroundAssetSet;
}

export const backgroundAssets = {
  /** @deprecated Use custom product media instead. Planned for removal in 0.3.0. */
  "orbital-field": {
    dark: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: orbitalFieldDarkAvifDesktop,
        mobile: orbitalFieldDarkAvifMobile,
        source: orbitalFieldDarkSvg,
      },
      webp: {
        desktop: orbitalFieldDarkWebpDesktop,
        mobile: orbitalFieldDarkWebpMobile,
        source: orbitalFieldDarkSvg,
      },
    },
    light: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: orbitalFieldLightAvifDesktop,
        mobile: orbitalFieldLightAvifMobile,
        source: orbitalFieldLightSvg,
      },
      webp: {
        desktop: orbitalFieldLightWebpDesktop,
        mobile: orbitalFieldLightWebpMobile,
        source: orbitalFieldLightSvg,
      },
    },
  },
  /** @deprecated Use custom product media instead. Planned for removal in 0.3.0. */
  "monolith-field": {
    dark: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: monolithFieldDarkAvifDesktop,
        mobile: monolithFieldDarkAvifMobile,
        source: monolithFieldDarkSvg,
      },
      webp: {
        desktop: monolithFieldDarkWebpDesktop,
        mobile: monolithFieldDarkWebpMobile,
        source: monolithFieldDarkSvg,
      },
    },
    light: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: monolithFieldLightAvifDesktop,
        mobile: monolithFieldLightAvifMobile,
        source: monolithFieldLightSvg,
      },
      webp: {
        desktop: monolithFieldLightWebpDesktop,
        mobile: monolithFieldLightWebpMobile,
        source: monolithFieldLightSvg,
      },
    },
  },
  /** @deprecated Use custom product media instead. Planned for removal in 0.3.0. */
  "signal-lattice": {
    dark: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: signalLatticeDarkAvifDesktop,
        mobile: signalLatticeDarkAvifMobile,
        source: signalLatticeDarkSvg,
      },
      webp: {
        desktop: signalLatticeDarkWebpDesktop,
        mobile: signalLatticeDarkWebpMobile,
        source: signalLatticeDarkSvg,
      },
    },
    light: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: signalLatticeLightAvifDesktop,
        mobile: signalLatticeLightAvifMobile,
        source: signalLatticeLightSvg,
      },
      webp: {
        desktop: signalLatticeLightWebpDesktop,
        mobile: signalLatticeLightWebpMobile,
        source: signalLatticeLightSvg,
      },
    },
  },
  /** @deprecated Use the CSS `ambient` Backdrop preset instead. */
  "optical-fog": {
    dark: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: opticalFogDarkAvifDesktop,
        mobile: opticalFogDarkAvifMobile,
        source: opticalFogDarkSvg,
      },
      webp: {
        desktop: opticalFogDarkWebpDesktop,
        mobile: opticalFogDarkWebpMobile,
        source: opticalFogDarkSvg,
      },
    },
    light: {
      width: 1600,
      height: 1000,
      avif: {
        desktop: opticalFogLightAvifDesktop,
        mobile: opticalFogLightAvifMobile,
        source: opticalFogLightSvg,
      },
      webp: {
        desktop: opticalFogLightWebpDesktop,
        mobile: opticalFogLightWebpMobile,
        source: opticalFogLightSvg,
      },
    },
  },
} satisfies Record<string, BackgroundAssetCollection>;

export type BackgroundAssetKey = keyof typeof backgroundAssets;
