import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Circle,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, Button } from "./actions";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { Popover, PopoverContent, PopoverTrigger } from "./overlays";
import { Icon } from "./primitives";
import { cn } from "./utils";

export interface ClarificationOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ClarificationPromptProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onSubmit" | "title"
> {
  title?: ReactNode;
  description?: ReactNode;
  mode?: "single" | "multiple";
  options: ClarificationOption[];
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  onSubmit?: (value: string | string[]) => void | Promise<void>;
  onSkip?: () => void;
  submitLabel?: ReactNode;
  skipLabel?: ReactNode;
  allowSkip?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

export const ClarificationPrompt = forwardRef<HTMLDivElement, ClarificationPromptProps>(
  (
    {
      title,
      description,
      mode = "single",
      options,
      value,
      defaultValue,
      onValueChange,
      onSubmit,
      onSkip,
      submitLabel,
      skipLabel,
      allowSkip = false,
      disabled = false,
      loading = false,
      className,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const copy = messages.aiInteraction;
    const multiple = mode === "multiple";
    const [selected, setSelected] = useControllableState<string | string[]>({
      value,
      defaultValue: defaultValue ?? (multiple ? [] : ""),
      onChange: onValueChange,
    });
    const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const [submitting, setSubmitting] = useState(false);
    const values = Array.isArray(selected) ? selected : selected ? [selected] : [];
    const canSubmit = values.length > 0 && !disabled && !loading && !submitting;
    const selectedIndex = options.findIndex(
      (option) => values.includes(option.value) && !option.disabled,
    );
    const firstEnabledIndex = Math.max(
      0,
      options.findIndex((option) => !option.disabled),
    );
    const tabbableIndex = selectedIndex >= 0 ? selectedIndex : firstEnabledIndex;

    const select = (option: ClarificationOption) => {
      if (disabled || loading || option.disabled) return;
      if (!multiple) {
        setSelected(option.value);
        return;
      }
      setSelected(
        values.includes(option.value)
          ? values.filter((item) => item !== option.value)
          : [...values, option.value],
      );
    };

    const moveRadioSelection = (start: number, direction: 1 | -1) => {
      for (let step = 0; step < options.length; step += 1) {
        const index =
          (start + direction * step + options.length) % Math.max(1, options.length);
        const option = options[index];
        if (!option?.disabled) {
          select(option);
          optionRefs.current[index]?.focus();
          return;
        }
      }
    };

    const handleRadioKeyDown = (
      event: KeyboardEvent<HTMLButtonElement>,
      index: number,
    ) => {
      if (multiple) return;
      switch (event.key) {
        case "ArrowDown":
        case "ArrowRight":
          event.preventDefault();
          moveRadioSelection(index + 1, 1);
          break;
        case "ArrowUp":
        case "ArrowLeft":
          event.preventDefault();
          moveRadioSelection(index - 1, -1);
          break;
        case "Home":
          event.preventDefault();
          moveRadioSelection(0, 1);
          break;
        case "End":
          event.preventDefault();
          moveRadioSelection(options.length - 1, -1);
          break;
        default:
          break;
      }
    };

    const submit = async () => {
      if (!canSubmit) return;
      setSubmitting(true);
      try {
        await onSubmit?.(selected);
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <section
        ref={ref}
        className={cn("mf-clarification-prompt", className)}
        aria-label={typeof title === "string" ? title : copy.clarificationTitle}
        data-mode={mode}
        {...props}
      >
        <header className="mf-ai-interaction__header">
          <span className="mf-ai-interaction__icon" aria-hidden="true">
            <HelpCircle size={15} />
          </span>
          <div>
            <strong>{title ?? copy.clarificationTitle}</strong>
            <p>{description ?? copy.clarificationDescription}</p>
          </div>
        </header>
        <div
          className="mf-clarification-prompt__options"
          role={multiple ? "group" : "radiogroup"}
          aria-label={copy.clarificationOptions}
          aria-required={multiple ? undefined : true}
        >
          {options.map((option, index) => {
            const checked = values.includes(option.value);
            return (
              <button
                key={option.value}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                type="button"
                className="mf-clarification-prompt__option"
                role={multiple ? "checkbox" : "radio"}
                aria-checked={checked}
                tabIndex={multiple ? undefined : index === tabbableIndex ? 0 : -1}
                disabled={disabled || loading || option.disabled}
                onKeyDown={(event) => handleRadioKeyDown(event, index)}
                onClick={() => select(option)}
              >
                <span className="mf-clarification-prompt__indicator" aria-hidden="true">
                  {checked ? multiple ? <Check size={12} /> : <span /> : null}
                </span>
                {option.icon ? (
                  <span className="mf-clarification-prompt__option-icon">
                    {option.icon}
                  </span>
                ) : null}
                <span className="mf-clarification-prompt__copy">
                  <strong>{option.label}</strong>
                  {option.description ? <small>{option.description}</small> : null}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mf-ai-interaction__actions">
          {allowSkip ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={disabled || loading}
              onClick={onSkip}
            >
              {skipLabel ?? copy.skip}
            </Button>
          ) : null}
          <Button
            variant="primary"
            size="sm"
            loading={loading || submitting}
            disabled={!canSubmit}
            onClick={() => void submit()}
          >
            {submitLabel ?? copy.submit}
          </Button>
        </div>
      </section>
    );
  },
);
ClarificationPrompt.displayName = "ClarificationPrompt";

export type ApprovalRequestStatus = "pending" | "approved" | "rejected";

export interface ApprovalRequestProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  title?: ReactNode;
  description?: ReactNode;
  risk?: "low" | "medium" | "high";
  items?: Array<{ label: ReactNode; value: ReactNode }>;
  status?: ApprovalRequestStatus;
  approveLabel?: ReactNode;
  rejectLabel?: ReactNode;
  onApprove?: () => void | Promise<void>;
  onReject?: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
}

export const ApprovalRequest = forwardRef<HTMLDivElement, ApprovalRequestProps>(
  (
    {
      title,
      description,
      risk = "medium",
      items,
      status = "pending",
      approveLabel,
      rejectLabel,
      onApprove,
      onReject,
      disabled = false,
      loading = false,
      className,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const copy = messages.aiInteraction;
    const [action, setAction] = useState<"approve" | "reject" | null>(null);
    const pending = status === "pending";
    const tone = risk === "high" ? "danger" : risk === "low" ? "info" : "warning";

    const run = async (next: "approve" | "reject") => {
      setAction(next);
      try {
        await (next === "approve" ? onApprove?.() : onReject?.());
      } finally {
        setAction(null);
      }
    };

    return (
      <section
        ref={ref}
        className={cn("mf-approval-request", className)}
        data-status={status}
        aria-label={typeof title === "string" ? title : copy.approvalTitle}
        {...props}
      >
        <header className="mf-ai-interaction__header">
          <span className="mf-ai-interaction__icon" aria-hidden="true">
            {risk === "high" ? <AlertTriangle size={15} /> : <ShieldCheck size={15} />}
          </span>
          <div>
            <strong>{title ?? copy.approvalTitle}</strong>
            <p>{description ?? copy.approvalDescription}</p>
          </div>
          <Badge tone={tone}>{copy.risk[risk]}</Badge>
        </header>
        {items?.length ? (
          <dl className="mf-approval-request__items">
            {items.map((item, index) => (
              <div key={index}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {pending ? (
          <div className="mf-ai-interaction__actions">
            <Button
              variant="secondary"
              size="sm"
              loading={action === "reject" || loading}
              disabled={disabled || (action !== null && action !== "reject")}
              onClick={() => void run("reject")}
            >
              {rejectLabel ?? copy.reject}
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={action === "approve" || loading}
              disabled={disabled || (action !== null && action !== "approve")}
              onClick={() => void run("approve")}
            >
              {approveLabel ?? copy.approve}
            </Button>
          </div>
        ) : (
          <div className="mf-approval-request__result" role="status">
            {status === "approved" ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <X size={14} aria-hidden="true" />
            )}
            {status === "approved" ? copy.approved : copy.rejected}
          </div>
        )}
      </section>
    );
  },
);
ApprovalRequest.displayName = "ApprovalRequest";

export interface PlanReviewStep {
  id: string;
  label: ReactNode;
  description?: ReactNode;
}

export type PlanReviewStatus = "pending" | "approved" | "changes-requested";

export interface PlanReviewProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  steps: PlanReviewStep[];
  status?: PlanReviewStatus;
  approveLabel?: ReactNode;
  requestChangesLabel?: ReactNode;
  onApprove?: () => void | Promise<void>;
  onRequestChanges?: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
}

export const PlanReview = forwardRef<HTMLDivElement, PlanReviewProps>(
  (
    {
      title,
      description,
      steps,
      status = "pending",
      approveLabel,
      requestChangesLabel,
      onApprove,
      onRequestChanges,
      disabled = false,
      loading = false,
      className,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const copy = messages.aiInteraction;
    const [action, setAction] = useState<"approve" | "changes" | null>(null);
    const pending = status === "pending";

    const run = async (next: "approve" | "changes") => {
      setAction(next);
      try {
        await (next === "approve" ? onApprove?.() : onRequestChanges?.());
      } finally {
        setAction(null);
      }
    };

    return (
      <section
        ref={ref}
        className={cn("mf-plan-review", className)}
        data-status={status}
        aria-label={typeof title === "string" ? title : copy.planTitle}
        {...props}
      >
        <header className="mf-ai-interaction__header">
          <span className="mf-ai-interaction__icon" aria-hidden="true">
            <Circle size={14} />
          </span>
          <div>
            <strong>{title ?? copy.planTitle}</strong>
            <p>{description ?? copy.planDescription}</p>
          </div>
          <Badge
            tone={
              status === "approved"
                ? "success"
                : status === "changes-requested"
                  ? "warning"
                  : "info"
            }
          >
            {status === "approved"
              ? copy.approved
              : status === "changes-requested"
                ? copy.changesRequested
                : copy.pending}
          </Badge>
        </header>
        <ol className="mf-plan-review__steps">
          {steps.map((step, index) => (
            <li key={step.id}>
              <span>{index + 1}</span>
              <div>
                <strong>{step.label}</strong>
                {step.description ? <p>{step.description}</p> : null}
              </div>
            </li>
          ))}
        </ol>
        {pending ? (
          <div className="mf-ai-interaction__actions">
            <Button
              variant="secondary"
              size="sm"
              loading={action === "changes" || loading}
              disabled={disabled || (action !== null && action !== "changes")}
              onClick={() => void run("changes")}
            >
              {requestChangesLabel ?? copy.requestChanges}
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={action === "approve" || loading}
              disabled={disabled || (action !== null && action !== "approve")}
              onClick={() => void run("approve")}
            >
              {approveLabel ?? copy.approvePlan}
            </Button>
          </div>
        ) : null}
      </section>
    );
  },
);
PlanReview.displayName = "PlanReview";

export interface ModelSelectorOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  contextWindow?: ReactNode;
  badges?: ReactNode[];
  disabled?: boolean;
}

export interface ModelSelectorProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  options: ModelSelectorOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  placeholder?: ReactNode;
  disabled?: boolean;
}

export const ModelSelector = forwardRef<HTMLDivElement, ModelSelectorProps>(
  (
    {
      options,
      value,
      defaultValue,
      onValueChange,
      label,
      placeholder,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const copy = messages.aiInteraction;
    const [open, setOpen] = useState(false);
    const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const optionsRef = useRef(options);
    optionsRef.current = options;
    const [selected, setSelected] = useControllableState({
      value,
      defaultValue: defaultValue ?? options[0]?.value ?? "",
      onChange: onValueChange,
    });
    const selectedRef = useRef(selected);
    selectedRef.current = selected;
    const [activeIndex, setActiveIndex] = useState(0);
    const selectedOption = options.find((option) => option.value === selected);
    const accessibleLabel =
      typeof selectedOption?.label === "string"
        ? selectedOption.label
        : typeof placeholder === "string"
          ? placeholder
          : selected;

    const enabledIndex = (start: number, direction: 1 | -1) => {
      for (let step = 0; step < options.length; step += 1) {
        const index =
          (start + direction * step + options.length) % Math.max(1, options.length);
        if (!options[index]?.disabled) return index;
      }
      return Math.max(0, Math.min(start, options.length - 1));
    };

    const focusOption = (index: number) => {
      const next = enabledIndex(index, 1);
      setActiveIndex(next);
      optionRefs.current[next]?.focus();
    };

    const chooseOption = (option: ModelSelectorOption) => {
      if (option.disabled) return;
      setSelected(option.value);
      setOpen(false);
    };

    useEffect(() => {
      if (!open) return;
      const selectedIndex = optionsRef.current.findIndex(
        (option) => option.value === selectedRef.current && !option.disabled,
      );
      const initialIndex = selectedIndex >= 0 ? selectedIndex : enabledIndex(0, 1);
      setActiveIndex(initialIndex);
      const frame = window.requestAnimationFrame(() => {
        optionRefs.current[initialIndex]?.focus();
      });
      return () => window.cancelAnimationFrame(frame);
      // Focus is reset only when the controlled popover opens.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const handleOptionKeyDown = (
      event: KeyboardEvent<HTMLButtonElement>,
      index: number,
    ) => {
      let nextIndex = index;
      switch (event.key) {
        case "ArrowDown":
          nextIndex = enabledIndex(index + 1, 1);
          break;
        case "ArrowUp":
          nextIndex = enabledIndex(index - 1, -1);
          break;
        case "Home":
          nextIndex = enabledIndex(0, 1);
          break;
        case "End":
          nextIndex = enabledIndex(options.length - 1, -1);
          break;
        case "Enter":
        case " ":
          event.preventDefault();
          chooseOption(options[index]);
          return;
        default:
          return;
      }
      event.preventDefault();
      focusOption(nextIndex);
    };

    return (
      <div ref={ref} className={cn("mf-model-selector", className)} {...props}>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="mf-model-selector__trigger"
              leadingIcon={<Icon icon={Sparkles} size="sm" />}
              trailingIcon={<Icon icon={ChevronDown} size="xs" />}
              disabled={disabled}
              aria-label={`${copy.modelLabel}: ${accessibleLabel}`}
            >
              {selectedOption?.label ?? placeholder ?? copy.modelPlaceholder}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" side="top" className="mf-model-selector__content">
            <strong>{label ?? copy.modelLabel}</strong>
            <div role="listbox" aria-label={copy.modelOptions}>
              {options.map((option, index) => {
                const active = option.value === selected;
                return (
                  <button
                    key={option.value}
                    ref={(node) => {
                      optionRefs.current[index] = node;
                    }}
                    type="button"
                    role="option"
                    aria-selected={active}
                    tabIndex={index === activeIndex ? 0 : -1}
                    disabled={option.disabled}
                    onFocus={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleOptionKeyDown(event, index)}
                    onClick={() => chooseOption(option)}
                  >
                    <span className="mf-model-selector__check" aria-hidden="true">
                      {active ? <Check size={12} /> : null}
                    </span>
                    <span className="mf-model-selector__copy">
                      <strong>{option.label}</strong>
                      {option.description ? <small>{option.description}</small> : null}
                      {option.contextWindow ? (
                        <small>{copy.contextWindow(option.contextWindow)}</small>
                      ) : null}
                    </span>
                    {option.badges?.length ? (
                      <span className="mf-model-selector__badges">
                        {option.badges.map((badge, index) => (
                          <Badge key={index} tone="info">
                            {badge}
                          </Badge>
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);
ModelSelector.displayName = "ModelSelector";

export interface ContextMeterProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  used: number;
  limit: number;
  reserved?: number;
  label?: ReactNode;
  compact?: boolean;
  warningAt?: number;
  criticalAt?: number;
}

export const ContextMeter = forwardRef<HTMLDivElement, ContextMeterProps>(
  (
    {
      used,
      limit,
      reserved = 0,
      label,
      compact = false,
      warningAt = 0.75,
      criticalAt = 0.9,
      className,
      ...props
    },
    ref,
  ) => {
    const { formatNumber, messages } = useLocale();
    const copy = messages.aiInteraction;
    const safeLimit = Math.max(1, limit);
    const safeUsed = Math.max(0, Math.min(safeLimit, used));
    const safeReserved = Math.max(0, Math.min(safeLimit - safeUsed, reserved));
    const ratio = safeUsed / safeLimit;
    const tone = ratio >= criticalAt ? "danger" : ratio >= warningAt ? "warning" : "info";
    const usedPercent = (safeUsed / safeLimit) * 100;
    const reservedPercent = (safeReserved / safeLimit) * 100;

    return (
      <div
        ref={ref}
        className={cn("mf-context-meter", compact && "is-compact", className)}
        data-tone={tone}
        role="meter"
        aria-label={typeof label === "string" ? label : copy.contextLabel}
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        aria-valuenow={safeUsed}
        aria-valuetext={copy.contextValue(
          formatNumber(safeUsed),
          formatNumber(safeLimit),
        )}
        {...props}
      >
        {!compact ? (
          <div className="mf-context-meter__header">
            <span>{label ?? copy.contextLabel}</span>
            <strong>
              {formatNumber(safeUsed)} / {formatNumber(safeLimit)}
            </strong>
          </div>
        ) : null}
        <div className="mf-context-meter__track" aria-hidden="true">
          <span className="mf-context-meter__used" style={{ width: `${usedPercent}%` }} />
          {safeReserved ? (
            <span
              className="mf-context-meter__reserved"
              style={{ width: `${reservedPercent}%` }}
            />
          ) : null}
        </div>
        {!compact ? (
          <small>{copy.contextRemaining(formatNumber(safeLimit - safeUsed))}</small>
        ) : null}
      </div>
    );
  },
);
ContextMeter.displayName = "ContextMeter";
