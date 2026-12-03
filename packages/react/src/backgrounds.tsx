import {
  forwardRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import {
  backgroundAssets,
  type BackgroundAssetKey,
  type BackgroundAssetTheme,
} from "./background-assets";
import { CardCornerBorder } from "./rounded-card-border";
import { useTheme } from "./theme";
import { cn } from "./utils";

export type BackgroundPreset =
  | "none"
  | "ambient"
  | "grid"
  | "grain"
  | /** @deprecated Use `ambient` instead. */ "aura"
  | /** @deprecated Use `grid` or `grain` instead. */ "blueprint";
export type SurfacePreset =
  | "plain"
  | "raised"
  | "glass"
  | /** @deprecated Use `plain` or `raised` instead. */ "signal"
  | /** @deprecated Use `plain` instead. */ "etched"
  | /** @deprecated Use `raised` instead. */ "spotlight"
  | /** @deprecated Use `plain` instead. */ "matrix";
export type BackgroundIntensity = "subtle" | "medium" | "strong";
export type BackgroundMask = "none" | "edges" | "top" | "center";
export type BackgroundMotion = "static" | "drift";
export type MediaBackdropOverlay = "none" | "soft" | "medium" | "strong" | "gradient";
export type MediaBackdropTone = "auto" | BackgroundAssetTheme;

export interface BackdropProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  preset?: BackgroundPreset;
  intensity?: BackgroundIntensity;
  motion?: BackgroundMotion;
  fixed?: boolean;
  mask?: BackgroundMask;
}

export const Backdrop = forwardRef<HTMLDivElement, BackdropProps>(
  (
    {
      preset = "none",
      intensity = "subtle",
      motion = "static",
      fixed = false,
      mask = "edges",
      className,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn("mf-backdrop", className)}
      aria-hidden="true"
      role="presentation"
      data-preset={preset}
      data-intensity={intensity}
      data-motion={motion}
      data-fixed={fixed || undefined}
      data-mask={mask}
      {...props}
    />
  ),
);
Backdrop.displayName = "Backdrop";

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  preset?: SurfacePreset;
  intensity?: BackgroundIntensity;
}

export const Surface = forwardRef<HTMLDivElement, SurfaceProps>(
  ({ preset = "plain", intensity = "subtle", className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("mf-surface", className)}
      data-preset={preset}
      data-intensity={intensity}
      {...props}
    >
      <CardCornerBorder />
      <div className="mf-surface__content">{children}</div>
    </div>
  ),
);
Surface.displayName = "Surface";

export interface MediaBackdropSource {
  src: string;
  type?: string;
  media?: string;
}

export interface MediaBackdropProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** @deprecated Prefer custom `src`, `darkSrc`, `lightSrc` or `sources`. */
  preset?: BackgroundAssetKey;
  src?: string;
  darkSrc?: string;
  lightSrc?: string;
  sources?: MediaBackdropSource[];
  tone?: MediaBackdropTone;
  overlay?: MediaBackdropOverlay;
  focalPoint?: CSSProperties["objectPosition"];
  priority?: boolean;
  fallback?: ReactNode;
  children?: ReactNode;
}

export const MediaBackdrop = forwardRef<HTMLDivElement, MediaBackdropProps>(
  (
    {
      preset,
      src,
      darkSrc,
      lightSrc,
      sources = [],
      tone = "auto",
      overlay = "gradient",
      focalPoint = "center",
      priority = false,
      fallback,
      children,
      className,
      role,
      "aria-hidden": ariaHidden,
      ...props
    },
    ref,
  ) => {
    const { resolvedMode } = useTheme();
    const resolvedTone = tone === "auto" ? resolvedMode : tone;
    const hasCustomMedia = Boolean(src || darkSrc || lightSrc || sources.length > 0);
    const asset =
      !hasCustomMedia && preset ? backgroundAssets[preset][resolvedTone] : null;
    const themedSrc = resolvedTone === "dark" ? darkSrc : lightSrc;
    const currentSrc = hasCustomMedia
      ? (themedSrc ?? src)
      : (asset?.webp.desktop ?? null);
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const failed = !currentSrc || failedSrc === currentSrc;
    const pictureSources = hasCustomMedia
      ? sources
      : asset
        ? [
            {
              src: asset.avif.mobile,
              type: "image/avif",
              media: "(max-width: 700px)",
            },
            {
              src: asset.webp.mobile,
              type: "image/webp",
              media: "(max-width: 700px)",
            },
            { src: asset.avif.desktop, type: "image/avif" },
            { src: asset.webp.desktop, type: "image/webp" },
          ]
        : [];
    const decorative = children === undefined;

    return (
      <div
        ref={ref}
        className={cn("mf-media-backdrop", className)}
        role={role ?? (decorative ? "presentation" : undefined)}
        aria-hidden={ariaHidden ?? (decorative ? true : undefined)}
        data-tone={resolvedTone}
        data-overlay={overlay}
        data-has-media={!failed || undefined}
        data-media-failed={failed || undefined}
        {...props}
      >
        {currentSrc && failedSrc !== currentSrc ? (
          <picture className="mf-media-backdrop__media">
            {pictureSources.map((source) => (
              <source
                key={`${source.type ?? "image"}-${source.media ?? "all"}-${source.src}`}
                srcSet={source.src}
                type={source.type}
                media={source.media}
              />
            ))}
            <img
              src={currentSrc}
              alt=""
              loading={priority ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={priority ? "high" : "auto"}
              draggable={false}
              onError={() => setFailedSrc(currentSrc)}
              style={{ objectPosition: focalPoint }}
            />
          </picture>
        ) : (
          <div className="mf-media-backdrop__fallback" aria-hidden="true">
            {fallback}
          </div>
        )}
        <div className="mf-media-backdrop__overlay" aria-hidden="true" />
        {children !== undefined ? (
          <div className="mf-media-backdrop__content">{children}</div>
        ) : null}
      </div>
    );
  },
);
MediaBackdrop.displayName = "MediaBackdrop";

export { backgroundAssets };
export type {
  BackgroundAssetCollection,
  BackgroundAssetFormat,
  BackgroundAssetKey,
  BackgroundAssetSet,
  BackgroundAssetSize,
  BackgroundAssetTheme,
} from "./background-assets";
