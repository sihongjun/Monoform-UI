import {
  forwardRef,
  lazy,
  Suspense,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import {
  BorderBeam as BaseBorderBeam,
  type BorderBeamProps as BaseBorderBeamProps,
} from "border-beam";
import {
  ThinkingOrb as BaseThinkingOrb,
  type ThinkingOrbProps as BaseThinkingOrbProps,
  type OrbSize,
  type OrbState,
  type OrbTheme,
} from "thinking-orbs";
import {
  VoiceBeam as BaseVoiceBeam,
  useMicrophone as useVoiceMicrophone,
  type VoiceBeamProps as BaseVoiceBeamProps,
} from "voice-glow";
import {
  VoiceRing as BaseVoiceRing,
  useMicrophone as useRingMicrophone,
  type VoiceRingProps as BaseVoiceRingProps,
} from "voice-ring";
import {
  BotAvatar as BaseBotAvatar,
  type BotAvatarProps as BaseBotAvatarProps,
} from "bot-avatars";
import type { MetalFxProps as BaseMetalFxProps } from "metal-fx";
import { useLocale } from "./locale";
import { useTheme } from "./theme";
import { cn } from "./utils";

const LazyMetalFx = lazy(() =>
  import("metal-fx").then((module) => ({ default: module.MetalFx })),
);

type MotionTheme = "auto" | "dark" | "light";

function useMotionTheme(theme?: MotionTheme) {
  const { resolvedMode } = useTheme();
  return theme && theme !== "auto" ? theme : resolvedMode;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

function useDeferredMount() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return ready;
}

function useWebGLSupport() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    try {
      const context =
        canvas.getContext("webgl", { alpha: true, antialias: true }) ??
        canvas.getContext("experimental-webgl");
      setSupported(Boolean(context));
      if (context && "getExtension" in context) {
        (context as WebGLRenderingContext)
          .getExtension("WEBGL_lose_context")
          ?.loseContext();
      }
    } catch {
      setSupported(false);
    }
  }, []);

  return supported;
}

export type BorderBeamProps = BaseBorderBeamProps;
export type {
  BorderBeamColorVariant,
  BorderBeamSize,
  BorderBeamTheme,
} from "border-beam";

export const BorderBeam = forwardRef<HTMLDivElement, BorderBeamProps>(
  ({ theme, active = true, ...props }, ref) => {
    const resolvedTheme = useMotionTheme(theme);
    const reducedMotion = usePrefersReducedMotion();
    return (
      <BaseBorderBeam
        ref={ref}
        theme={resolvedTheme}
        active={active && !reducedMotion}
        {...props}
      />
    );
  },
);
BorderBeam.displayName = "BorderBeam";

export type ThinkingOrbProps = BaseThinkingOrbProps;
export type { OrbSize, OrbState, OrbTheme } from "thinking-orbs";

export function ThinkingOrb({
  state = "working",
  theme,
  "aria-label": ariaLabel,
  ...props
}: ThinkingOrbProps) {
  const resolvedTheme = useMotionTheme(theme);
  const { messages } = useLocale();
  return (
    <BaseThinkingOrb
      state={state}
      theme={resolvedTheme}
      aria-label={ariaLabel ?? messages.effects.thinkingOrb[state]}
      {...props}
    />
  );
}

export type ThinkingOrbStatusSize = Extract<OrbSize, 20 | 32>;

export interface ThinkingOrbStatusProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  state?: OrbState;
  size?: ThinkingOrbStatusSize;
  label?: ReactNode;
  elapsed?: ReactNode;
  theme?: OrbTheme;
  speed?: number;
  paused?: boolean;
}

export const ThinkingOrbStatus = forwardRef<HTMLDivElement, ThinkingOrbStatusProps>(
  (
    {
      state = "working",
      size = 32,
      label,
      elapsed,
      theme,
      speed,
      paused,
      className,
      role,
      "aria-label": ariaLabel,
      "aria-live": ariaLive,
      "aria-atomic": ariaAtomic,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const visibleLabel = label ?? messages.effects.thinkingOrb[state] ?? state;
    const hasElapsed = elapsed !== undefined && elapsed !== null && elapsed !== "";

    return (
      <div
        ref={ref}
        className={cn("mf-thinking-orb-status", className)}
        role={role ?? "status"}
        aria-label={ariaLabel}
        aria-live={ariaLive ?? "polite"}
        aria-atomic={ariaAtomic ?? "true"}
        data-state={state}
        data-size={size}
        {...props}
      >
        <ThinkingOrb
          className="mf-thinking-orb-status__orb"
          state={state}
          size={size}
          theme={theme}
          speed={speed}
          paused={paused}
          aria-hidden="true"
        />
        <span className="mf-thinking-orb-status__label">{visibleLabel}</span>
        {hasElapsed ? (
          <span className="mf-thinking-orb-status__elapsed">{elapsed}</span>
        ) : null}
      </div>
    );
  },
);
ThinkingOrbStatus.displayName = "ThinkingOrbStatus";

export type VoiceBeamProps = BaseVoiceBeamProps;
export type {
  MicrophoneState,
  UseMicrophoneOptions,
  UseMicrophoneResult,
  VoiceBeamColorVariant,
  VoiceBeamLevel,
} from "voice-glow";

export const VoiceBeam = forwardRef<HTMLDivElement, VoiceBeamProps>(
  ({ theme, ...props }, ref) => {
    const resolvedTheme = useMotionTheme(theme);
    return <BaseVoiceBeam ref={ref} theme={resolvedTheme} {...props} />;
  },
);
VoiceBeam.displayName = "VoiceBeam";

export const useMicrophone = useVoiceMicrophone;
export const useVoiceRingMicrophone = useRingMicrophone;

export type VoiceRingProps = BaseVoiceRingProps;
export type {
  VoiceOrbEmotion,
  VoiceOrbState,
  VoiceOrbType,
  VoiceRingType,
} from "voice-ring";

export function VoiceRing({
  type,
  state = "idle",
  theme,
  "aria-label": ariaLabel,
  ...props
}: VoiceRingProps) {
  const resolvedTheme = useMotionTheme(theme);
  const { messages } = useLocale();
  return (
    <BaseVoiceRing
      type={type}
      state={state}
      theme={resolvedTheme}
      aria-label={ariaLabel ?? messages.effects.voiceRing[state]}
      {...props}
    />
  );
}

/** Surface treatment for a Monoform agent identity. */
export type BotAvatarMaterial = "default" | "mono-flat" | "mono-chrome";

export interface BotAvatarProps extends BaseBotAvatarProps {
  /** `mono-flat` is the default pure-color silhouette; `mono-chrome` keeps the silver treatment. */
  material?: BotAvatarMaterial;
}
export type { BotAvatarState, BotAvatarType } from "bot-avatars";

const monoChromeBotDefaults = {
  shading: "plastic",
  color: "#a9aeb8",
  ink: "#292c32",
  brightness: 1,
  saturation: 1,
  depth: 1.24,
  roundness: 0.8,
  shadow: 0.78,
  highlight: 1.92,
  light: 292,
  rim: 1.7,
  spread: 1.42,
  speed: 0.82,
  turn: 0.52,
  jumpEvery: 12,
  jumpHeight: 16,
  jumpLean: 4,
  jumpSquash: 1.05,
  jumpSpin: 1,
} satisfies Partial<BaseBotAvatarProps>;

function paintMonoChromeMaterial(canvas: HTMLCanvasElement) {
  if (!canvas.width || !canvas.height) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  const { width, height } = canvas;
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalCompositeOperation = "source-atop";

  const reflection = context.createLinearGradient(0, 0, width, height);
  reflection.addColorStop(0, "rgba(255, 255, 255, 0.78)");
  reflection.addColorStop(0.28, "rgba(255, 255, 255, 0.06)");
  reflection.addColorStop(0.54, "rgba(39, 44, 54, 0.26)");
  reflection.addColorStop(0.76, "rgba(255, 255, 255, 0.24)");
  reflection.addColorStop(1, "rgba(18, 21, 28, 0.34)");
  context.globalAlpha = 0.46;
  context.fillStyle = reflection;
  context.fillRect(0, 0, width, height);

  const highlight = context.createRadialGradient(
    width * 0.34,
    height * 0.24,
    0,
    width * 0.34,
    height * 0.24,
    width * 0.58,
  );
  highlight.addColorStop(0, "rgba(255, 255, 255, 0.86)");
  highlight.addColorStop(0.3, "rgba(255, 255, 255, 0.22)");
  highlight.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.globalAlpha = 0.46;
  context.fillStyle = highlight;
  context.fillRect(0, 0, width, height);

  const specular = context.createLinearGradient(0, 0, width, 0);
  specular.addColorStop(0, "rgba(255, 255, 255, 0)");
  specular.addColorStop(0.24, "rgba(255, 255, 255, 0.08)");
  specular.addColorStop(0.38, "rgba(255, 255, 255, 0.58)");
  specular.addColorStop(0.56, "rgba(255, 255, 255, 0)");
  specular.addColorStop(0.72, "rgba(255, 255, 255, 0.38)");
  specular.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.globalAlpha = 0.42;
  context.fillStyle = specular;
  context.fillRect(0, 0, width, height);

  const iridescence = context.createLinearGradient(0, height, width, 0);
  iridescence.addColorStop(0, "rgba(91, 214, 255, 0.5)");
  iridescence.addColorStop(0.34, "rgba(91, 214, 255, 0)");
  iridescence.addColorStop(0.58, "rgba(255, 148, 225, 0.35)");
  iridescence.addColorStop(0.78, "rgba(255, 232, 174, 0)");
  iridescence.addColorStop(1, "rgba(178, 143, 255, 0.28)");
  context.globalAlpha = 0.24;
  context.fillStyle = iridescence;
  context.fillRect(0, 0, width, height);
  context.restore();
}

function colorChannels(context: CanvasRenderingContext2D, color: string) {
  context.save();
  context.fillStyle = color;
  const normalized = context.fillStyle;
  context.restore();
  const hex = normalized.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw = hex[1]!;
    const expanded =
      raw.length === 3 ? `${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}` : raw;
    const value = Number.parseInt(expanded, 16);
    return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
  }
  const rgb = normalized.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  return rgb
    ? ([Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] as const)
    : ([0, 0, 0] as const);
}

function paintMonoFlatMaterial(
  canvas: HTMLCanvasElement,
  bodyColor: string,
  eyeColor: string,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const body = colorChannels(context, bodyColor);
  const eye = colorChannels(context, eyeColor);
  for (let index = 0; index < image.data.length; index += 4) {
    if (!image.data[index + 3]) continue;
    const red = image.data[index] ?? 0;
    const green = image.data[index + 1] ?? 0;
    const blue = image.data[index + 2] ?? 0;
    const bodyDistance =
      (red - body[0]) ** 2 + (green - body[1]) ** 2 + (blue - body[2]) ** 2;
    const eyeDistance =
      (red - eye[0]) ** 2 + (green - eye[1]) ** 2 + (blue - eye[2]) ** 2;
    const target = eyeDistance < bodyDistance ? eye : body;
    image.data[index] = target[0];
    image.data[index + 1] = target[1];
    image.data[index + 2] = target[2];
  }
  context.putImageData(image, 0, 0);
}

export const BotAvatar = forwardRef<HTMLCanvasElement, BotAvatarProps>(
  (
    {
      type = "clover",
      state = "default",
      material = "mono-flat",
      theme,
      className,
      size = 64,
      paused = false,
      style,
      path: customPath,
      color,
      ink,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const resolvedTheme = useMotionTheme(theme);
    const { messages } = useLocale();
    const typeLabel = messages.effects.botType[type] ?? type;
    const stateLabel = messages.effects.botState[state] ?? state;
    const monoFlat = material === "mono-flat";
    const monoChrome = material === "mono-chrome";
    const layered = monoFlat || monoChrome;
    const flatBodyColor = color ?? (resolvedTheme === "dark" ? "#ffffff" : "#111111");
    const flatEyeColor = ink ?? (resolvedTheme === "dark" ? "#111111" : "#ffffff");
    const monoFlatBotDefaults = monoFlat
      ? {
          shading: "flat" as const,
          color: flatBodyColor,
          ink: flatEyeColor,
          shadow: 0,
          highlight: 0,
          depth: 0.2,
          roundness: 0,
          rim: 0,
          spread: 0.4,
        }
      : undefined;
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const shellRef = useRef<HTMLSpanElement>(null);
    const materialRef = useRef<HTMLCanvasElement>(null);
    const reducedMotion = usePrefersReducedMotion();
    useImperativeHandle(ref, () => canvasRef.current as HTMLCanvasElement, []);

    useEffect(() => {
      if (!layered) return;
      const source = canvasRef.current;
      const shell = shellRef.current;
      const material = materialRef.current;
      if (!source || !shell || !material) return;

      let frame = 0;
      let timer = 0;
      let observer: ResizeObserver | null = null;
      const render = () => {
        const sourceRect = source.getBoundingClientRect();
        const shellRect = shell.getBoundingClientRect();
        if (!sourceRect.width || !sourceRect.height) return;

        if (material.width !== source.width || material.height !== source.height) {
          material.width = source.width;
          material.height = source.height;
        }
        material.style.left = `${sourceRect.left - shellRect.left}px`;
        material.style.top = `${sourceRect.top - shellRect.top}px`;
        material.style.width = `${sourceRect.width}px`;
        material.style.height = `${sourceRect.height}px`;

        const context = material.getContext("2d");
        if (context) {
          context.clearRect(0, 0, material.width, material.height);
          context.drawImage(source, 0, 0);
          if (monoFlat) {
            paintMonoFlatMaterial(material, flatBodyColor, flatEyeColor);
          } else {
            paintMonoChromeMaterial(material);
          }
          material.dataset.mfBotMaterialReady = "true";
        }
      };

      const loop = () => {
        render();
        frame = window.requestAnimationFrame(loop);
      };

      if (paused || reducedMotion) {
        timer = window.setTimeout(render, 80);
        if (typeof ResizeObserver === "function") {
          observer = new ResizeObserver(render);
          observer.observe(source);
        }
      } else {
        frame = window.requestAnimationFrame(loop);
      }

      return () => {
        window.cancelAnimationFrame(frame);
        window.clearTimeout(timer);
        observer?.disconnect();
      };
    }, [
      flatBodyColor,
      flatEyeColor,
      layered,
      monoFlat,
      paused,
      reducedMotion,
      state,
      type,
    ]);

    const avatar = (
      <BaseBotAvatar
        {...(monoFlat ? monoFlatBotDefaults : undefined)}
        {...(monoChrome ? monoChromeBotDefaults : undefined)}
        size={size}
        ref={canvasRef}
        type={type}
        state={state}
        theme={resolvedTheme}
        paused={paused}
        style={monoFlat ? { ...style, opacity: 0 } : style}
        path={customPath}
        color={monoFlat ? flatBodyColor : color}
        ink={monoFlat ? flatEyeColor : ink}
        className={cn(
          monoFlat && "mf-bot-avatar--mono-flat",
          monoChrome && "mf-bot-avatar--mono-chrome",
          className,
        )}
        data-mf-bot-material={material}
        aria-label={ariaLabel ?? messages.effects.botAvatar(typeLabel, stateLabel)}
        {...props}
      />
    );

    if (!layered) return avatar;

    return (
      <span
        ref={shellRef}
        className={cn("mf-bot-avatar-shell", monoFlat && "mf-bot-avatar-shell--flat")}
        style={{
          width: typeof size === "number" ? `${size}px` : size,
          height: typeof size === "number" ? `${size}px` : size,
        }}
      >
        {avatar}
        <canvas
          ref={materialRef}
          className={cn(
            "mf-bot-avatar-shell__material",
            monoFlat && "mf-bot-avatar-shell__material--flat",
          )}
          data-mf-bot-material={material}
          aria-hidden="true"
        />
      </span>
    );
  },
);
BotAvatar.displayName = "BotAvatar";

export type MetalFxProps = BaseMetalFxProps;

export const MetalFx = forwardRef<HTMLDivElement, MetalFxProps>(
  (
    {
      theme,
      paused = false,
      disableGlow = false,
      variant = "button",
      children,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const resolvedTheme = useMotionTheme(theme);
    const reducedMotion = usePrefersReducedMotion();
    const ready = useDeferredMount();
    const webglSupported = useWebGLSupport();

    if (!ready || !webglSupported) {
      return (
        <div
          ref={ref}
          className={cn("mf-metal-fx-fallback", className)}
          data-mf-theme={resolvedTheme}
          data-variant={variant}
          style={style}
        >
          <span className="mf-metal-fx-fallback__child">{children}</span>
        </div>
      );
    }
    return (
      <Suspense
        fallback={
          <div
            className={cn("mf-metal-fx-fallback", className)}
            data-mf-theme={resolvedTheme}
            data-variant={variant}
            style={style}
          >
            <span className="mf-metal-fx-fallback__child">{children}</span>
          </div>
        }
      >
        <LazyMetalFx
          ref={ref}
          theme={resolvedTheme}
          paused={paused || reducedMotion}
          disableGlow={disableGlow || reducedMotion}
          variant={variant}
          className={className}
          style={style}
          {...props}
        >
          {children}
        </LazyMetalFx>
      </Suspense>
    );
  },
);
MetalFx.displayName = "MetalFx";

export interface MetalTextProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children" | "color"
> {
  children: string;
  font: string;
  color: string;
  strength?: number;
  theme?: MotionTheme;
  reflectionTargets?: ReadonlyArray<MetalFxReflectionTarget>;
  innerShadow?: unknown;
  glow?: boolean;
  glowGain?: number;
  metalOpacity?: number;
  shaderScale?: number;
}

export function MetalText({
  theme,
  children,
  font,
  color,
  strength = 1,
  className,
  style,
  ...props
}: MetalTextProps) {
  const resolvedTheme = useMotionTheme(theme);
  const reducedMotion = usePrefersReducedMotion();
  return (
    <span
      {...props}
      className={cn("mf-metal-text", className)}
      data-theme={resolvedTheme}
      data-reduced-motion={reducedMotion || undefined}
      style={{
        font,
        color,
        opacity: Math.max(0, Math.min(1, strength)),
        ...style,
      }}
    >
      {children}
    </span>
  );
}

export interface MetalBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  strength?: number;
  theme?: MotionTheme;
  scale?: number;
  reflectionTargets?: ReadonlyArray<MetalFxReflectionTarget>;
  metalOpacity?: number;
  shaderScale?: number;
  core?: unknown;
  gradient?: unknown;
  glow?: boolean;
  textColor?: string;
}

export function MetalBadge({
  theme,
  children = "New",
  className,
  strength = 1,
  style,
  ...props
}: MetalBadgeProps) {
  const resolvedTheme = useMotionTheme(theme);
  return (
    <span
      {...props}
      className={cn("mf-metal-badge-fallback", "mf-metal-badge", className)}
      data-theme={resolvedTheme}
      style={{
        opacity: Math.max(0, Math.min(1, strength)),
        ...style,
      }}
    >
      {children}
    </span>
  );
}

export type MetalFxReflectionTarget = RefObject<HTMLElement | null>;
export type MetalFxPreset = "chromatic" | "silver" | "gold";
export type MetalFxVariant = "button" | "circle";
export type MetalFxTheme = "auto" | "dark" | "light";

export function useMetalBend(_ref?: RefObject<HTMLElement | null>) {
  return undefined;
}

export function useMetalTextReflection(_ref?: RefObject<HTMLElement | null>) {
  return undefined;
}
