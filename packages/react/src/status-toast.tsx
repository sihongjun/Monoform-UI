import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from "lucide-react";
import { useLocale } from "./locale";
import { cn } from "./utils";

export type StatusToastTone = "success" | "error" | "warning" | "info";

export interface StatusToastItem {
  id: string;
  tone: StatusToastTone;
  title: ReactNode;
  message?: ReactNode;
  duration?: number;
  action?: ReactNode;
}

export interface StatusToastStackProps extends HTMLAttributes<HTMLDivElement> {
  items: StatusToastItem[];
  onDismiss?: (id: string) => void;
  defaultDuration?: number;
  maxVisible?: number;
  position?: "top-right" | "bottom-right";
  fixed?: boolean;
  label?: string;
}

const toneIcons = {
  success: CheckCircle2,
  error: XCircle,
  warning: TriangleAlert,
  info: Info,
};

function StatusToastCard({
  item,
  duration,
  onDismiss,
}: {
  item: StatusToastItem;
  duration: number;
  onDismiss?: (id: string) => void;
}) {
  const { messages } = useLocale();
  const [progress, setProgress] = useState(1);
  const [closing, setClosing] = useState(false);
  const remaining = useRef(duration);
  const startedAt = useRef(0);
  const frame = useRef<number | null>(null);
  const exitTimer = useRef<number | null>(null);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const finiteDuration = Number.isFinite(duration) && duration > 0;
  const Icon = toneIcons[item.tone];

  const clearTimers = () => {
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
    frame.current = null;
    exitTimer.current = null;
  };

  const dismiss = () => {
    if (closing) return;
    clearTimers();
    setClosing(true);
    exitTimer.current = window.setTimeout(() => onDismissRef.current?.(item.id), 260);
  };

  const start = (milliseconds: number) => {
    if (!finiteDuration || milliseconds <= 0) return;
    startedAt.current = performance.now();
    const tick = (now: number) => {
      const next = Math.max(0, milliseconds - (now - startedAt.current));
      setProgress(next / duration);
      if (next <= 0) {
        dismiss();
        return;
      }
      frame.current = window.requestAnimationFrame(tick);
    };
    frame.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    remaining.current = duration;
    setProgress(1);
    setClosing(false);
    start(duration);
    return clearTimers;
    // The item identity resets the countdown; onDismiss is held in a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, item.id]);

  const pause = () => {
    if (!finiteDuration || closing) return;
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    frame.current = null;
    remaining.current = Math.max(
      0,
      remaining.current - (performance.now() - startedAt.current),
    );
  };

  const resume = () => {
    if (!finiteDuration || closing || remaining.current <= 0) return;
    start(remaining.current);
  };

  return (
    <div
      className="mf-status-toast"
      data-tone={item.tone}
      data-state={closing ? "closing" : "open"}
      role="status"
      aria-live="polite"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) resume();
      }}
    >
      <Icon className="mf-status-toast__icon" size={18} aria-hidden="true" />
      <div className="mf-status-toast__body">
        <strong className="mf-status-toast__title">{item.title}</strong>
        {item.message ? (
          <span className="mf-status-toast__message">{item.message}</span>
        ) : null}
        {item.action ? (
          <div className="mf-status-toast__action">{item.action}</div>
        ) : null}
      </div>
      <button
        type="button"
        className="mf-status-toast__close"
        aria-label={messages.overlays.closeNotification}
        onClick={dismiss}
      >
        <X size={12} aria-hidden="true" />
      </button>
      {finiteDuration ? (
        <span
          className="mf-status-toast__progress"
          aria-hidden="true"
          style={{ transform: `scaleX(${progress})` }}
        />
      ) : null}
    </div>
  );
}

export const StatusToastStack = forwardRef<HTMLDivElement, StatusToastStackProps>(
  (
    {
      items,
      onDismiss,
      defaultDuration = 5000,
      maxVisible = 5,
      position = "top-right",
      fixed = false,
      label,
      className,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();

    useEffect(() => {
      for (const item of items.slice(maxVisible)) onDismiss?.(item.id);
    }, [items, maxVisible, onDismiss]);

    return (
      <div
        ref={ref}
        className={cn("mf-status-toast-stack", className)}
        data-position={position}
        data-fixed={fixed || undefined}
        role="log"
        aria-live="polite"
        aria-label={label ?? messages.common.notification}
        {...props}
      >
        {items.slice(0, maxVisible).map((item) => (
          <StatusToastCard
            key={item.id}
            item={item}
            duration={item.duration ?? defaultDuration}
            onDismiss={onDismiss}
          />
        ))}
      </div>
    );
  },
);
StatusToastStack.displayName = "StatusToastStack";
