import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import {
  Bot,
  Check,
  ChevronDown,
  Clipboard,
  ExternalLink,
  FileText,
  MoreHorizontal,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
  Wrench,
  X,
} from "lucide-react";
import { Badge, IconButton } from "./actions";
import { EmptyState, Spinner } from "./feedback";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { cn } from "./utils";

export interface ChatThreadProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  empty?: ReactNode;
  autoScroll?: boolean;
  /**
   * @deprecated Use the native `aria-label` prop instead.
   */
  ariaLabel?: string;
}

export const ChatThread = forwardRef<HTMLDivElement, ChatThreadProps>(
  (
    {
      children,
      empty,
      autoScroll = true,
      ariaLabel,
      className,
      "aria-label": nativeAriaLabel,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const localRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const node = localRef.current;
      if (!autoScroll || !node) return;
      node.scrollTop = node.scrollHeight;
    }, [autoScroll, children]);

    return (
      <div
        ref={(node) => {
          localRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn("mf-chat-thread", className)}
        role="log"
        aria-label={nativeAriaLabel ?? ariaLabel ?? messages.agentChat.threadLabel}
        aria-live="polite"
        aria-relevant="additions text"
        {...props}
      >
        {children ?? empty ?? (
          <EmptyState
            icon={<Sparkles size={18} aria-hidden="true" />}
            title={messages.agentChat.emptyTitle}
            description={messages.agentChat.emptyDescription}
          />
        )}
      </div>
    );
  },
);
ChatThread.displayName = "ChatThread";

export type ChatMessageRole = "user" | "assistant" | "system" | "tool";
export type ChatMessageStatus = "idle" | "streaming" | "complete" | "error";

export interface ChatMessageProps extends HTMLAttributes<HTMLElement> {
  role?: ChatMessageRole;
  name?: ReactNode;
  avatar?: ReactNode;
  timestamp?: ReactNode;
  status?: ChatMessageStatus;
  actions?: ReactNode;
}

export function ChatMessage({
  role = "assistant",
  name,
  avatar,
  timestamp,
  status = "idle",
  actions,
  className,
  children,
  ...props
}: ChatMessageProps) {
  const { messages } = useLocale();
  const displayName = name ?? messages.agentChat.roleLabels[role];
  const fallbackAvatar =
    role === "user" ? (
      <User size={15} aria-hidden="true" />
    ) : role === "tool" ? (
      <Wrench size={15} aria-hidden="true" />
    ) : (
      <Bot size={15} aria-hidden="true" />
    );

  return (
    <article
      className={cn(
        "mf-chat-message",
        `mf-chat-message--${role}`,
        status === "error" && "is-error",
        className,
      )}
      aria-busy={status === "streaming" || undefined}
      {...props}
    >
      <div className="mf-chat-message__avatar" aria-hidden="true">
        {avatar ?? fallbackAvatar}
      </div>
      <div className="mf-chat-message__body">
        <header className="mf-chat-message__header">
          <strong>{displayName}</strong>
          {timestamp ? <time>{timestamp}</time> : null}
        </header>
        <div className="mf-chat-message__content">{children}</div>
        {actions ? <div className="mf-chat-message__actions">{actions}</div> : null}
      </div>
    </article>
  );
}

export interface StreamingTextProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children"
> {
  text?: ReactNode;
  children?: ReactNode;
  state?: "streaming" | "complete" | "interrupted";
}

export function StreamingText({
  text,
  children,
  state = "streaming",
  className,
  ...props
}: StreamingTextProps) {
  return (
    <span
      className={cn("mf-streaming-text", className)}
      data-state={state}
      aria-live={state === "streaming" ? "polite" : undefined}
      aria-busy={state === "streaming" || undefined}
      {...props}
    >
      {children ?? text}
      {state === "streaming" ? (
        <span className="mf-streaming-text__cursor" aria-hidden="true" />
      ) : null}
    </span>
  );
}

export interface MessageActionsProps extends HTMLAttributes<HTMLDivElement> {
  content?: string;
  onCopy?: () => void | Promise<void>;
  onRetry?: () => void;
  onFeedback?: (feedback: "positive" | "negative") => void;
  onMore?: () => void;
}

export function MessageActions({
  content,
  onCopy,
  onRetry,
  onFeedback,
  onMore,
  className,
  ...props
}: MessageActionsProps) {
  const { messages } = useLocale();
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const copy = async () => {
    if (onCopy) await onCopy();
    else if (content && navigator.clipboard) {
      await navigator.clipboard.writeText(content);
    }
    setCopied(true);
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={cn("mf-message-actions", className)} {...props}>
      <IconButton
        label={copied ? messages.agentChat.copied : messages.agentChat.copy}
        size="sm"
        onClick={() => void copy()}
      >
        {copied ? (
          <Check size={13} aria-hidden="true" />
        ) : (
          <Clipboard size={13} aria-hidden="true" />
        )}
      </IconButton>
      {onRetry ? (
        <IconButton label={messages.agentChat.retry} size="sm" onClick={onRetry}>
          <RotateCcw size={13} aria-hidden="true" />
        </IconButton>
      ) : null}
      {onFeedback ? (
        <>
          <IconButton
            label={messages.agentChat.goodResponse}
            size="sm"
            onClick={() => onFeedback("positive")}
          >
            <ThumbsUp size={13} aria-hidden="true" />
          </IconButton>
          <IconButton
            label={messages.agentChat.badResponse}
            size="sm"
            onClick={() => onFeedback("negative")}
          >
            <ThumbsDown size={13} aria-hidden="true" />
          </IconButton>
        </>
      ) : null}
      {onMore ? (
        <IconButton label={messages.agentChat.moreActions} size="sm" onClick={onMore}>
          <MoreHorizontal size={13} aria-hidden="true" />
        </IconButton>
      ) : null}
    </div>
  );
}

export interface ReasoningPanelProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  title?: ReactNode;
  status?: "thinking" | "complete" | "error";
  duration?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ReasoningPanel({
  title,
  status = "complete",
  duration,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  children,
  ...props
}: ReasoningPanelProps) {
  const { messages } = useLocale();
  const contentId = useId();
  const titleId = useId();
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const statusLabel =
    status === "thinking"
      ? messages.agentChat.running
      : status === "error"
        ? messages.agentChat.failed
        : messages.agentChat.completed;

  return (
    <section
      className={cn("mf-reasoning-panel", className)}
      data-status={status}
      {...props}
    >
      <button
        type="button"
        className="mf-reasoning-panel__trigger"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setOpen(!isOpen)}
      >
        {status === "thinking" ? (
          <Spinner size="sm" />
        ) : (
          <Sparkles size={14} aria-hidden="true" />
        )}
        <span id={titleId}>{title ?? messages.agentChat.reasoning}</span>
        {duration ? <small>{duration}</small> : null}
        <Badge
          tone={
            status === "error" ? "danger" : status === "complete" ? "success" : "info"
          }
        >
          {statusLabel}
        </Badge>
        <ChevronDown
          className="mf-reasoning-panel__chevron"
          size={13}
          aria-hidden="true"
        />
      </button>
      {isOpen ? (
        <div
          className="mf-reasoning-panel__content"
          id={contentId}
          role="region"
          aria-labelledby={titleId}
        >
          {children}
        </div>
      ) : null}
    </section>
  );
}

export type AgentToolStatus =
  "pending" | "running" | "awaiting-approval" | "complete" | "error";

export interface ToolCallProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  name: string;
  title?: ReactNode;
  description?: ReactNode;
  status?: AgentToolStatus;
  parameters?: Record<string, ReactNode>;
  icon?: ReactNode;
}

function useToolStatusLabel(status: AgentToolStatus) {
  const { messages } = useLocale();
  return {
    pending: messages.agentChat.awaitingApproval,
    running: messages.agentChat.running,
    "awaiting-approval": messages.agentChat.awaitingApproval,
    complete: messages.agentChat.completed,
    error: messages.agentChat.failed,
  }[status];
}

export function ToolCall({
  name,
  title,
  description,
  status = "running",
  parameters,
  icon,
  className,
  children,
  ...props
}: ToolCallProps) {
  const { messages } = useLocale();
  const statusLabel = useToolStatusLabel(status);
  const tone =
    status === "error"
      ? "danger"
      : status === "complete"
        ? "success"
        : status === "awaiting-approval" || status === "pending"
          ? "warning"
          : "info";

  return (
    <div className={cn("mf-tool-call", className)} data-status={status} {...props}>
      <div className="mf-tool-call__header">
        <span className="mf-tool-call__icon">
          {icon ?? <Wrench size={15} aria-hidden="true" />}
        </span>
        <div className="mf-tool-call__copy">
          <strong>{title ?? name}</strong>
          <span>
            {messages.agentChat.toolCall} · {name}
          </span>
        </div>
        <Badge tone={tone}>{statusLabel}</Badge>
      </div>
      {description ? <p className="mf-tool-call__description">{description}</p> : null}
      {parameters && Object.keys(parameters).length ? (
        <dl className="mf-tool-call__parameters">
          {Object.entries(parameters).map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </div>
  );
}

export interface ToolResultProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  status?: "running" | "success" | "error";
  output?: ReactNode;
  onRetry?: () => void;
}

export function ToolResult({
  title,
  status = "success",
  output,
  onRetry,
  className,
  children,
  ...props
}: ToolResultProps) {
  const { messages } = useLocale();
  return (
    <div
      className={cn("mf-tool-result", className)}
      data-status={status}
      role={status === "error" ? "alert" : "status"}
      {...props}
    >
      <div className="mf-tool-result__header">
        {status === "running" ? (
          <Spinner size="sm" />
        ) : (
          <span className="mf-tool-result__dot" aria-hidden="true" />
        )}
        <strong>{title ?? messages.agentChat.result}</strong>
        {onRetry && status === "error" ? (
          <button type="button" onClick={onRetry}>
            <RotateCcw size={12} aria-hidden="true" />
            {messages.agentChat.retryTool}
          </button>
        ) : null}
      </div>
      {(children ?? output) ? (
        <div className="mf-tool-result__content">{children ?? output}</div>
      ) : null}
    </div>
  );
}

export interface CitationProps extends Omit<HTMLAttributes<HTMLSpanElement>, "title"> {
  index: number;
  title: ReactNode;
  source?: ReactNode;
  locator?: ReactNode;
  snippet?: ReactNode;
  href?: string;
  onClick?: () => void;
}

export function Citation({
  index,
  title,
  source,
  locator,
  snippet,
  href,
  onClick,
  className,
  ...props
}: CitationProps) {
  const content = (
    <>
      <span className="mf-citation__index" aria-hidden="true">
        {index}
      </span>
      <span className="mf-citation__copy">
        <strong>{title}</strong>
        {source || locator ? (
          <small>
            {source}
            {source && locator ? " · " : null}
            {locator}
          </small>
        ) : null}
        {snippet ? <span>{snippet}</span> : null}
      </span>
      {href ? <ExternalLink size={12} aria-hidden="true" /> : null}
    </>
  );
  return (
    <span className={cn("mf-citation", className)} {...props}>
      {href ? (
        <a href={href} target="_blank" rel="noreferrer">
          {content}
        </a>
      ) : (
        <button type="button" onClick={onClick}>
          {content}
        </button>
      )}
    </span>
  );
}

export interface AgentAttachment {
  id: string;
  name: string;
  size?: string;
  type?: string;
  status?: "uploading" | "ready" | "error";
  progress?: number;
  error?: ReactNode;
}

export interface AttachmentListProps extends HTMLAttributes<HTMLUListElement> {
  files: AgentAttachment[];
  onRemove?: (file: AgentAttachment) => void;
}

export function AttachmentList({
  files,
  onRemove,
  className,
  ...props
}: AttachmentListProps) {
  const { messages } = useLocale();
  return (
    <ul
      className={cn("mf-attachment-list", className)}
      aria-label={messages.agentChat.attachments}
      {...props}
    >
      {files.map((file) => (
        <li key={file.id} data-status={file.status ?? "ready"}>
          <span className="mf-attachment-list__icon">
            <FileText size={14} aria-hidden="true" />
          </span>
          <span className="mf-attachment-list__copy">
            <strong>{file.name}</strong>
            <small>
              {[file.type, file.size].filter(Boolean).join(" · ")}
              {file.error ? ` · ${file.error}` : ""}
            </small>
            {file.status === "uploading" ? (
              <span className="mf-attachment-list__progress" aria-hidden="true">
                <i
                  style={{ width: `${Math.max(0, Math.min(100, file.progress ?? 0))}%` }}
                />
              </span>
            ) : null}
          </span>
          {onRemove ? (
            <button
              type="button"
              aria-label={messages.agentChat.removeAttachment(file.name)}
              onClick={() => onRemove(file)}
            >
              <X size={11} aria-hidden="true" />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export interface AgentSuggestion {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface SuggestionListProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  suggestions: AgentSuggestion[];
  title?: ReactNode;
}

export function SuggestionList({
  suggestions,
  title,
  className,
  ...props
}: SuggestionListProps) {
  const { messages } = useLocale();
  return (
    <div className={cn("mf-suggestion-list", className)} {...props}>
      <strong className="mf-suggestion-list__title">
        {title ?? messages.agentChat.suggestions}
      </strong>
      <div className="mf-suggestion-list__items">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.id}
            type="button"
            aria-label={`${messages.agentChat.useSuggestion(suggestion.label)}${suggestion.description ? `: ${suggestion.description}` : ""}`}
            onClick={suggestion.onSelect}
          >
            {suggestion.icon ?? <Sparkles size={12} aria-hidden="true" />}
            <span>
              <strong>{suggestion.label}</strong>
              {suggestion.description ? <small>{suggestion.description}</small> : null}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
