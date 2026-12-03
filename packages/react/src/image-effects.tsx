import {
  Component,
  forwardRef,
  lazy,
  Suspense,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  ImageGenerationCycleEvent,
  ImageGenerationHandle as BaseImageGenerationHandle,
  ImageGenerationPreset as BaseImageGenerationPreset,
  ImageGenerationProps as BaseImageGenerationProps,
  ImageGenerationTheme as BaseImageGenerationTheme,
} from "img-fx";
import { useLocale } from "./locale";
import { useTheme } from "./theme";
import { cn } from "./utils";

const LazyBaseImageGeneration = lazy(() =>
  import("img-fx").then((module) => ({ default: module.ImageGeneration })),
);

export type ImageGenerationPreset = BaseImageGenerationPreset;
export type ImageGenerationTheme = BaseImageGenerationTheme;
export type ImageGenerationCycle = ImageGenerationCycleEvent;
export type ImageGenerationHandle = BaseImageGenerationHandle;
export type ImageGenerationPhase =
  | "loading"
  | "revealing"
  | "visible"
  | "hiding"
  | "regenerating"
  | "idle"
  | "fallback"
  | "reduced-motion";

type RuntimeSupport = "checking" | "supported" | "unsupported";

export interface ImageGenerationProps extends Omit<
  BaseImageGenerationProps,
  "theme" | "onCycle"
> {
  theme?: ImageGenerationTheme;
  loadingLabel?: string;
  respectReducedMotion?: boolean;
  onCycle?: (event: ImageGenerationCycleEvent) => void;
  onPhaseChange?: (phase: ImageGenerationPhase) => void;
}

interface ImageFxErrorBoundaryProps {
  children: ReactNode;
  resetKey: string;
  onError: () => void;
}

interface ImageFxErrorBoundaryState {
  hasError: boolean;
}

class ImageFxErrorBoundary extends Component<
  ImageFxErrorBoundaryProps,
  ImageFxErrorBoundaryState
> {
  state: ImageFxErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ImageFxErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  componentDidUpdate(previousProps: ImageFxErrorBoundaryProps) {
    if (this.state.hasError && previousProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reducedMotion;
}

function useWebGLSupport(): RuntimeSupport {
  const [support, setSupport] = useState<RuntimeSupport>("checking");

  useEffect(() => {
    const canvas = document.createElement("canvas");
    try {
      const context =
        canvas.getContext("webgl2", { alpha: true, antialias: true }) ??
        canvas.getContext("webgl", { alpha: true, antialias: true });
      setSupport(context ? "supported" : "unsupported");
      if (context && "getExtension" in context) {
        (context as WebGLRenderingContext)
          .getExtension("WEBGL_lose_context")
          ?.loseContext();
      }
    } catch {
      setSupport("unsupported");
    }
  }, []);

  return support;
}

function phaseFromCycle(
  phase: ImageGenerationCycleEvent["phase"],
  pendingPhase: ImageGenerationPhase | null,
): ImageGenerationPhase {
  if (phase === "idle" && pendingPhase) return pendingPhase;
  if (phase === "reveal") return "revealing";
  if (phase === "visible") return "visible";
  if (phase === "hide") return "hiding";
  return "idle";
}

export const ImageGeneration = forwardRef<ImageGenerationHandle, ImageGenerationProps>(
  (
    {
      preset = "pixels-organic",
      theme,
      paused = false,
      children,
      className,
      style,
      loadingLabel,
      respectReducedMotion = true,
      onCycle,
      onPhaseChange,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const { resolvedMode } = useTheme();
    const { messages } = useLocale();
    const labels = messages.effects.imageGeneration;
    const innerRef = useRef<BaseImageGenerationHandle>(null);
    const pendingPhaseRef = useRef<ImageGenerationPhase | null>(null);
    const phaseRef = useRef<ImageGenerationPhase>("loading");
    const onPhaseChangeRef = useRef(onPhaseChange);
    const fallbackTimerRef = useRef<number | null>(null);
    const [phase, setPhase] = useState<ImageGenerationPhase>("loading");
    const [runtimeError, setRuntimeError] = useState(false);
    const prefersReducedMotion = usePrefersReducedMotion();
    const reducedMotion = respectReducedMotion && prefersReducedMotion;
    const webglSupport = useWebGLSupport();
    const resolvedTheme = theme && theme !== "auto" ? theme : resolvedMode;

    const canRenderEffect =
      !reducedMotion && !runtimeError && webglSupport === "supported";
    const capabilityPhase: ImageGenerationPhase | null = reducedMotion
      ? "reduced-motion"
      : runtimeError || webglSupport === "unsupported"
        ? "fallback"
        : null;
    const phaseToUse: ImageGenerationPhase =
      phase === "loading"
        ? (capabilityPhase ?? (webglSupport === "checking" ? "loading" : "idle"))
        : phase;
    const phaseLabel =
      phaseToUse === "loading" && loadingLabel
        ? loadingLabel
        : phaseToUse === "reduced-motion"
          ? labels.reducedMotion
          : labels[phaseToUse];
    phaseRef.current = phase;
    onPhaseChangeRef.current = onPhaseChange;

    const clearFallbackTimer = () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    };

    const transitionFallback = (nextPhase: ImageGenerationPhase, delayMs: number) => {
      clearFallbackTimer();
      if (reducedMotion || delayMs <= 0) {
        if (nextPhase === "visible" || nextPhase === "idle") {
          pendingPhaseRef.current = null;
        }
        setPhase(nextPhase);
        return;
      }
      fallbackTimerRef.current = window.setTimeout(() => {
        fallbackTimerRef.current = null;
        if (nextPhase === "visible" || nextPhase === "idle") {
          pendingPhaseRef.current = null;
        }
        setPhase(nextPhase);
      }, delayMs);
    };

    useEffect(() => {
      onPhaseChangeRef.current?.(phaseToUse);
    }, [phaseToUse]);

    useEffect(() => {
      setRuntimeError(false);
    }, [preset, resolvedTheme]);

    useEffect(() => clearFallbackTimer, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return innerRef.current?.element ?? null;
        },
        triggerReveal(options) {
          pendingPhaseRef.current = "revealing";
          setPhase("revealing");
          if (canRenderEffect) {
            innerRef.current?.triggerReveal(options);
          } else {
            transitionFallback("visible", 900);
          }
        },
        triggerHide() {
          const fallbackIsActive =
            phaseRef.current === "revealing" ||
            phaseRef.current === "visible" ||
            phaseRef.current === "hiding" ||
            phaseRef.current === "regenerating";
          if (canRenderEffect ? !innerRef.current?.isImageActive() : !fallbackIsActive) {
            return;
          }
          pendingPhaseRef.current = "hiding";
          setPhase("hiding");
          if (canRenderEffect) {
            innerRef.current?.triggerHide();
          } else {
            transitionFallback("idle", 650);
          }
        },
        triggerRegenerate(options) {
          const fallbackIsActive =
            phaseRef.current === "revealing" ||
            phaseRef.current === "visible" ||
            phaseRef.current === "hiding" ||
            phaseRef.current === "regenerating";
          if (canRenderEffect ? !innerRef.current?.isImageActive() : !fallbackIsActive) {
            return;
          }
          pendingPhaseRef.current = "regenerating";
          setPhase("regenerating");
          if (canRenderEffect) {
            innerRef.current?.triggerRegenerate(options);
          } else {
            transitionFallback("visible", 1600);
          }
        },
        isImageActive() {
          if (canRenderEffect) {
            return innerRef.current?.isImageActive() ?? false;
          }
          return (
            phaseRef.current === "revealing" ||
            phaseRef.current === "visible" ||
            phaseRef.current === "hiding" ||
            phaseRef.current === "regenerating"
          );
        },
      }),
      // transitionFallback reads timer refs and stable state setters; phase changes must not recreate the handle.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [canRenderEffect, reducedMotion],
    );

    const handleCycle = (event: ImageGenerationCycleEvent) => {
      const nextPhase = phaseFromCycle(event.phase, pendingPhaseRef.current);
      if (event.phase === "visible" || event.phase === "hide") {
        pendingPhaseRef.current = null;
      }
      setPhase(nextPhase);
      onCycle?.(event);
    };

    const rootProps = {
      ...props,
      className: cn(
        "mf-image-generation",
        !canRenderEffect && "mf-image-generation--fallback",
        className,
      ),
      style,
      role: props.role ?? "group",
      "aria-label": ariaLabel ?? labels.label,
      "aria-busy":
        phaseToUse === "loading" ||
        phaseToUse === "revealing" ||
        phaseToUse === "regenerating"
          ? true
          : undefined,
      "data-phase": phaseToUse,
      "data-preset": preset,
      "data-theme": resolvedTheme,
      "data-fallback": !canRenderEffect || undefined,
    };

    return (
      <div {...rootProps}>
        {canRenderEffect ? (
          <ImageFxErrorBoundary
            resetKey={`${preset}:${resolvedTheme}`}
            onError={() => setRuntimeError(true)}
          >
            <Suspense
              fallback={<div className="mf-image-generation__deferred">{children}</div>}
            >
              <LazyBaseImageGeneration
                {...props}
                ref={innerRef}
                preset={preset}
                theme={resolvedTheme}
                paused={paused}
                className="mf-image-generation__renderer"
                onCycle={handleCycle}
              >
                {children}
              </LazyBaseImageGeneration>
            </Suspense>
          </ImageFxErrorBoundary>
        ) : (
          children
        )}
        <span
          className="mf-image-generation__status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {phaseLabel}
        </span>
      </div>
    );
  },
);

ImageGeneration.displayName = "ImageGeneration";
