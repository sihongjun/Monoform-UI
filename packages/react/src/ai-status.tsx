import { forwardRef, useEffect, useRef, type HTMLAttributes } from "react";
import { useLocale } from "./locale";
import { useTheme } from "./theme";
import { cn } from "./utils";

export type AIStatus =
  "thinking" | "searching" | "listening" | "solving" | "speaking" | "error";

export const aiStatusLabels: Record<AIStatus, string> = {
  thinking: "Thinking...",
  searching: "Searching...",
  listening: "Listening...",
  solving: "Solving...",
  speaking: "Speaking...",
  error: "Connection interrupted",
};

interface Point {
  x: number;
  y: number;
  z: number;
  phase: number;
  size: number;
}

function createSphere(count = 180): Point[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - (index / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * index;
    return {
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
      phase: (Math.sin(index * 91.73) + 1) * Math.PI,
      size: 0.8 + ((Math.sin(index * 37.41) + 1) / 2) * 0.8,
    };
  });
}

function drawOrb(
  canvas: HTMLCanvasElement,
  points: Point[],
  state: AIStatus,
  time: number,
) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (
    canvas.width !== Math.round(width * dpr) ||
    canvas.height !== Math.round(height * dpr)
  ) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);

  const style = getComputedStyle(canvas);
  const textColor = style.getPropertyValue("--mf-text").trim() || "currentColor";
  const mutedColor = style.getPropertyValue("--mf-text-muted").trim() || textColor;
  const dangerColor = style.getPropertyValue("--mf-red").trim() || "#ef7777";
  const isLight =
    document.documentElement.dataset.mfTheme === "light" ||
    canvas.closest(".mf-root")?.getAttribute("data-mf-theme") === "light";
  const ink = state === "error" ? dangerColor : textColor;
  const inkRgb = isLight ? "17,19,21" : "245,246,247";
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.33;
  const speeds: Record<AIStatus, number> = {
    thinking: 0.58,
    searching: 0.34,
    listening: 0.44,
    solving: 0.9,
    speaking: 0.5,
    error: 0.12,
  };

  const glow = context.createRadialGradient(cx, cy, 1, cx, cy, radius * 1.3);
  glow.addColorStop(
    0,
    state === "error" ? "rgba(255,100,100,.08)" : `rgba(${inkRgb},.05)`,
  );
  glow.addColorStop(0.64, `rgba(${inkRgb},.01)`);
  glow.addColorStop(1, `rgba(${inkRgb},0)`);
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  context.save();
  context.translate(cx, cy);
  context.rotate(-0.18);
  context.strokeStyle = mutedColor;
  context.globalAlpha = 0.16;
  context.lineWidth = 0.8;
  context.setLineDash([2, 5]);
  [0.72, 1, 1.23].forEach((scale, index) => {
    context.beginPath();
    context.ellipse(
      0,
      0,
      radius * scale,
      radius * scale * (0.34 + index * 0.07),
      index * 0.4,
      0,
      Math.PI * 2,
    );
    context.stroke();
  });
  context.restore();

  const yaw = time * speeds[state];
  const pitch = -0.2 + Math.sin(time * 0.35) * 0.1;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const scanAngle = time * 0.72;
  const projected: Array<{
    x: number;
    y: number;
    z: number;
    alpha: number;
    size: number;
  }> = [];

  points.forEach((point, index) => {
    let sourceX = point.x;
    let sourceY = point.y;
    let sourceZ = point.z;

    if (state === "listening") {
      const pulse = 1 + Math.sin(time * 3.2 + point.y * 5 + point.phase * 0.12) * 0.055;
      sourceX *= pulse;
      sourceY *= pulse;
      sourceZ *= pulse;
    } else if (state === "speaking") {
      const wave = 1 + Math.sin(time * 4.1 - point.y * 7.5 + point.phase * 0.1) * 0.11;
      sourceX *= wave;
      sourceY *= wave;
      sourceZ *= wave;
    } else if (state === "solving") {
      sourceX += Math.sin(time * 2.2 + Math.floor(point.y * 5) * 0.72) * 0.045;
    } else if (state === "error") {
      sourceX += Math.sin(time * 9 + index * 3.1) * 0.008;
      sourceY += Math.cos(time * 8 + index * 2.7) * 0.008;
    }

    const x1 = sourceX * cosY - sourceZ * sinY;
    const z1 = sourceX * sinY + sourceZ * cosY;
    const y1 = sourceY * cosX - z1 * sinX;
    const z2 = sourceY * sinX + z1 * cosX;
    const perspective = 1.55 / (1.55 + z2 * 0.46);
    const depth = Math.max(0, Math.min(1, (1 - z2) / 2));
    let alpha = 0.22 + depth * 0.78;

    if (state === "searching") {
      const pointAngle = Math.atan2(sourceZ, sourceX);
      const angularDistance = Math.abs(
        Math.atan2(Math.sin(pointAngle - scanAngle), Math.cos(pointAngle - scanAngle)),
      );
      const meridianDistance = Math.min(angularDistance, Math.PI - angularDistance);
      const scanHighlight = Math.exp(-Math.pow(meridianDistance / 0.14, 2));
      alpha *= 0.36 + scanHighlight * 0.92;
    }
    if (state === "error") alpha *= 0.48;

    projected.push({
      x: cx + x1 * radius * perspective,
      y: cy + y1 * radius * perspective,
      z: z2,
      alpha,
      size: point.size * (0.74 + depth * 0.5),
    });
  });

  projected.sort((a, b) => b.z - a.z);
  projected.forEach((point) => {
    context.beginPath();
    context.arc(point.x, point.y, point.size, 0, Math.PI * 2);
    context.fillStyle = ink;
    context.globalAlpha = point.alpha;
    context.fill();
  });
  context.globalAlpha = 1;

  if (state === "searching") {
    context.save();
    context.translate(cx, cy);
    context.strokeStyle = ink;
    context.lineWidth = 0.8;
    context.setLineDash([1.5, 5]);
    context.globalAlpha = 0.2;
    context.beginPath();
    context.ellipse(
      0,
      0,
      Math.max(1.5, Math.abs(Math.cos(scanAngle)) * radius),
      radius * 0.98,
      -0.08,
      0,
      Math.PI * 2,
    );
    context.stroke();
    context.setLineDash([]);
    context.globalAlpha = 0.62;
    const scanDotY = Math.sin(time * 1.7) * radius * 0.72;
    const scanDotX =
      Math.cos(scanAngle) * Math.sqrt(Math.max(0, radius * radius - scanDotY * scanDotY));
    context.beginPath();
    context.arc(scanDotX, scanDotY, 1.7, 0, Math.PI * 2);
    context.fillStyle = ink;
    context.fill();
    context.restore();
    context.globalAlpha = 1;
  }

  if (state === "speaking") {
    for (let ring = 0; ring < 3; ring += 1) {
      const progress = (time * 0.22 + ring * 0.33) % 1;
      context.beginPath();
      context.arc(cx, cy, radius * (0.7 + progress * 0.8), 0, Math.PI * 2);
      context.strokeStyle = ink;
      context.globalAlpha = (1 - progress) * 0.14;
      context.lineWidth = 0.8;
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  if (state === "error") {
    context.beginPath();
    context.arc(cx, cy, radius * 1.06, 0, Math.PI * 2);
    context.strokeStyle = dangerColor;
    context.globalAlpha = 0.45;
    context.lineWidth = 1;
    context.stroke();
    context.globalAlpha = 1;
  }
}

export interface AIStatusOrbProps extends HTMLAttributes<HTMLDivElement> {
  state?: AIStatus;
  size?: number;
  speed?: number;
  paused?: boolean;
  label?: string;
}

export const AIStatusOrb = forwardRef<HTMLDivElement, AIStatusOrbProps>(
  (
    {
      state = "thinking",
      size = 180,
      speed = 1,
      paused = false,
      label,
      className,
      style,
      ...props
    },
    forwardedRef,
  ) => {
    const localRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { resolvedMode } = useTheme();
    const { messages } = useLocale();

    useEffect(() => {
      const container = localRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      const points = createSphere();
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let frame = 0;
      let phase = 0;
      let lastTime = performance.now();
      let visible = true;

      const render = (time: number) => {
        drawOrb(canvas, points, state, time);
      };

      const animate = (time: number) => {
        const delta = Math.min(0.05, Math.max(0, (time - lastTime) / 1000));
        lastTime = time;
        phase += delta * speed;
        render(phase);
        frame = requestAnimationFrame(animate);
      };

      const sync = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        if (paused || reduceMotion.matches || !visible || document.hidden) {
          render(phase || 0.8);
          return;
        }
        lastTime = performance.now();
        frame = requestAnimationFrame(animate);
      };

      const resizeObserver = new ResizeObserver(() => render(phase));
      const intersectionObserver = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        sync();
      });
      const onVisibilityChange = () => sync();

      resizeObserver.observe(container);
      intersectionObserver.observe(container);
      reduceMotion.addEventListener("change", sync);
      document.addEventListener("visibilitychange", onVisibilityChange);
      sync();

      return () => {
        if (frame) cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        reduceMotion.removeEventListener("change", sync);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    }, [paused, resolvedMode, speed, state]);

    return (
      <div
        ref={(node) => {
          localRef.current = node;
          if (typeof forwardedRef === "function") forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        className={cn("mf-ai-orb", className)}
        style={{ width: size, height: size, ...style }}
        data-state={state}
        {...props}
      >
        <canvas
          ref={canvasRef}
          className="mf-ai-orb__canvas"
          role="img"
          aria-label={label ?? messages.ai.orbLabel(messages.ai[state])}
        />
      </div>
    );
  },
);

AIStatusOrb.displayName = "AIStatusOrb";

export interface AIStatusPillProps extends HTMLAttributes<HTMLDivElement> {
  state?: AIStatus;
  label?: string;
  elapsed?: string;
}

export function AIStatusPill({
  state = "thinking",
  label,
  elapsed,
  className,
  ...props
}: AIStatusPillProps) {
  const { messages } = useLocale();
  return (
    <div
      className={cn("mf-ai-pill", `mf-ai-pill--${state}`, className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      <span className="mf-ai-pill__dot" aria-hidden="true" />
      <span>{label ?? messages.ai[state]}</span>
      {elapsed ? <span className="mf-ai-pill__elapsed">{elapsed}</span> : null}
    </div>
  );
}
