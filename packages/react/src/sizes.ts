export type ControlSize = "sm" | "md" | "lg";
export type SurfaceSize = ControlSize | "full";

export function controlSizeClass(size?: ControlSize) {
  return size ? `mf-control-size-${size}` : undefined;
}

export function surfaceSizeClass(size?: SurfaceSize) {
  return size ? `mf-surface-size-${size}` : undefined;
}
