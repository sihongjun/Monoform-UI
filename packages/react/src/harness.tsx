import { useEffect, useMemo, useState, type HTMLAttributes, type ReactNode } from "react";
import {
  Bot,
  CheckCircle2,
  ChevronLeft,
  CircleDashed,
  CircleSlash,
  Database,
  GitBranch,
  Hammer,
  ShieldCheck,
  Sparkles,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { Badge, Button } from "./actions";
import { DescriptionItem, DescriptionList } from "./description-list";
import { Timeline } from "./timeline";
import { TreeView, type TreeViewNode } from "./tree-view";
import {
  Alert,
  EmptyState,
  Progress,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./feedback";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { cn } from "./utils";

export type HarnessRunStatus =
  "queued" | "running" | "paused" | "succeeded" | "failed" | "cancelled" | "needs-review";

export interface RunOverviewMetric {
  id: string;
  label: ReactNode;
  value: ReactNode;
  description?: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}

export interface RunOverviewProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  status: HarnessRunStatus;
  runId?: ReactNode;
  model?: ReactNode;
  startedAt?: ReactNode;
  finishedAt?: ReactNode;
  duration?: ReactNode;
  progress?: number;
  completedCases?: number;
  totalCases?: number;
  metrics?: RunOverviewMetric[];
  actions?: ReactNode;
}

export type HarnessEvaluationStatus = "passed" | "failed" | "warning" | "skipped";

export interface EvaluationMetric {
  id: string;
  label: ReactNode;
  value: ReactNode;
  max?: number;
  description?: ReactNode;
}

export interface EvaluationSummaryProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  status: HarnessEvaluationStatus;
  title?: ReactNode;
  description?: ReactNode;
  primaryScore?: { value: number; max?: number; label?: ReactNode };
  metrics?: EvaluationMetric[];
  reason?: ReactNode;
  actions?: ReactNode;
}

export type HarnessSpanType =
  "agent" | "model" | "tool" | "retrieval" | "approval" | "custom";

export type HarnessSpanStatus =
  "pending" | "running" | "success" | "warning" | "error" | "cancelled";

export interface HarnessTraceAttribute {
  id: string;
  label: ReactNode;
  value: ReactNode;
}

export interface HarnessTraceEvent {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  status?: HarnessSpanStatus;
}

export interface HarnessTraceSpan {
  id: string;
  name: ReactNode;
  type: HarnessSpanType;
  status: HarnessSpanStatus;
  title?: ReactNode;
  description?: ReactNode;
  offsetMs?: number;
  durationMs?: number;
  input?: ReactNode;
  output?: ReactNode;
  error?: ReactNode;
  attributes?: HarnessTraceAttribute[];
  events?: HarnessTraceEvent[];
  children?: HarnessTraceSpan[];
}

export interface TraceViewerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onSelect"
> {
  spans: HarnessTraceSpan[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedIdChange?: (spanId: string | undefined, span?: HarnessTraceSpan) => void;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (spanIds: string[]) => void;
  loading?: boolean;
  emptyMessage?: ReactNode;
  formatDuration?: (durationMs: number) => ReactNode;
}

const RUN_STATUS_TONES: Record<
  HarnessRunStatus,
  "neutral" | "success" | "warning" | "danger" | "info"
> = {
  queued: "neutral",
  running: "info",
  paused: "warning",
  succeeded: "success",
  failed: "danger",
  cancelled: "neutral",
  "needs-review": "warning",
};

const EVALUATION_STATUS_TONES: Record<
  HarnessEvaluationStatus,
  "neutral" | "success" | "warning" | "danger" | "info"
> = {
  passed: "success",
  failed: "danger",
  warning: "warning",
  skipped: "neutral",
};

const SPAN_STATUS_TONES: Record<
  HarnessSpanStatus,
  "neutral" | "success" | "warning" | "danger" | "info"
> = {
  pending: "neutral",
  running: "info",
  success: "success",
  warning: "warning",
  error: "danger",
  cancelled: "neutral",
};

const SPAN_ICONS: Record<HarnessSpanType, ReactNode> = {
  agent: <Bot size={14} aria-hidden="true" />,
  model: <Sparkles size={14} aria-hidden="true" />,
  tool: <Hammer size={14} aria-hidden="true" />,
  retrieval: <Database size={14} aria-hidden="true" />,
  approval: <ShieldCheck size={14} aria-hidden="true" />,
  custom: <GitBranch size={14} aria-hidden="true" />,
};

const SPAN_STATUS_ICONS: Record<HarnessSpanStatus, ReactNode> = {
  pending: <CircleDashed size={13} aria-hidden="true" />,
  running: <Spinner size="sm" />,
  success: <CheckCircle2 size={13} aria-hidden="true" />,
  warning: <TriangleAlert size={13} aria-hidden="true" />,
  error: <TriangleAlert size={13} aria-hidden="true" />,
  cancelled: <CircleSlash size={13} aria-hidden="true" />,
};

function useIsHarnessMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return isMobile;
}

function findTraceSpan(
  spans: HarnessTraceSpan[],
  spanId: string,
): HarnessTraceSpan | undefined {
  for (const span of spans) {
    if (span.id === spanId) return span;
    const nested = span.children ? findTraceSpan(span.children, spanId) : undefined;
    if (nested) return nested;
  }
  return undefined;
}

function collectSpanAncestors(
  spans: HarnessTraceSpan[],
  spanId: string,
  parents: string[] = [],
): string[] {
  for (const span of spans) {
    if (span.id === spanId) return parents;
    if (span.children) {
      const result = collectSpanAncestors(span.children, spanId, [...parents, span.id]);
      if (result.length) return result;
    }
  }
  return [];
}

function traceNodes(
  spans: HarnessTraceSpan[],
  labels: ReturnType<typeof useLocale>["messages"]["harness"],
  formatDuration: (durationMs: number) => ReactNode,
): TreeViewNode[] {
  return spans.map((span) => ({
    id: span.id,
    icon: SPAN_ICONS[span.type],
    label: (
      <span className="mf-trace-viewer__span-label">
        <span>{span.title ?? span.name}</span>
        {span.durationMs !== undefined ? (
          <small>{formatDuration(span.durationMs)}</small>
        ) : null}
        <Badge tone={SPAN_STATUS_TONES[span.status]}>
          {labels.spanStatus[span.status]}
        </Badge>
      </span>
    ),
    description:
      typeof span.title !== "undefined" && span.title !== span.name
        ? span.name
        : undefined,
    children: span.children
      ? traceNodes(span.children, labels, formatDuration)
      : undefined,
  }));
}

function defaultDuration(durationMs: number) {
  return durationMs < 1000
    ? `${Math.round(durationMs)} ms`
    : `${(durationMs / 1000).toFixed(1)} s`;
}

export function RunOverview({
  title,
  status,
  runId,
  model,
  startedAt,
  finishedAt,
  duration,
  progress,
  completedCases,
  totalCases,
  metrics = [],
  actions,
  className,
  "aria-label": ariaLabel,
  ...props
}: RunOverviewProps) {
  const { messages } = useLocale();
  const labels = messages.harness;
  const resolvedProgress =
    progress ??
    (completedCases !== undefined && totalCases && totalCases > 0
      ? (completedCases / totalCases) * 100
      : undefined);

  return (
    <section
      className={cn("mf-run-overview", className)}
      aria-label={ariaLabel ?? labels.runOverview}
      {...props}
    >
      <div className="mf-run-overview__header">
        <div className="mf-run-overview__copy">
          <span>{labels.run}</span>
          <h2>{title}</h2>
          {runId ? <small>{runId}</small> : null}
        </div>
        <div className="mf-run-overview__actions">
          <Badge tone={RUN_STATUS_TONES[status]} dot>
            <span role="status" aria-live="polite">
              {labels.runStatus[status]}
            </span>
          </Badge>
          {actions}
        </div>
      </div>

      <DescriptionList className="mf-run-overview__meta">
        {model ? <DescriptionItem label={labels.model}>{model}</DescriptionItem> : null}
        {startedAt ? (
          <DescriptionItem label={labels.startedAt}>{startedAt}</DescriptionItem>
        ) : null}
        {finishedAt ? (
          <DescriptionItem label={labels.finishedAt}>{finishedAt}</DescriptionItem>
        ) : null}
        {duration ? (
          <DescriptionItem label={labels.duration}>{duration}</DescriptionItem>
        ) : null}
        {completedCases !== undefined ? (
          <DescriptionItem label={labels.cases}>
            {completedCases}
            {totalCases !== undefined ? ` / ${totalCases}` : null}
          </DescriptionItem>
        ) : null}
      </DescriptionList>

      {resolvedProgress !== undefined ? (
        <div className="mf-run-overview__progress">
          <Progress
            value={resolvedProgress}
            label={labels.runProgress}
            aria-valuetext={`${Math.round(resolvedProgress)}%`}
          />
          <span>{Math.round(resolvedProgress)}%</span>
        </div>
      ) : null}

      {metrics.length ? (
        <ul className="mf-run-overview__metrics">
          {metrics.map((metric) => (
            <li key={metric.id}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
              {metric.description ? <small>{metric.description}</small> : null}
              {metric.tone ? <Badge tone={metric.tone}>{labels.metric}</Badge> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function EvaluationSummary({
  status,
  title,
  description,
  primaryScore,
  metrics = [],
  reason,
  actions,
  className,
  "aria-label": ariaLabel,
  ...props
}: EvaluationSummaryProps) {
  const { messages } = useLocale();
  const labels = messages.harness;
  const scoreMax = primaryScore?.max ?? 100;
  const scorePercent = primaryScore
    ? Math.max(0, Math.min(100, (primaryScore.value / scoreMax) * 100))
    : undefined;

  return (
    <section
      className={cn("mf-evaluation-summary", className)}
      aria-label={ariaLabel ?? labels.evaluationSummary}
      {...props}
    >
      <header className="mf-evaluation-summary__header">
        <div>
          <span>{labels.evaluation}</span>
          <h2>{title ?? labels.evaluationSummary}</h2>
          {description ? <p>{description}</p> : null}
        </div>
        <Badge tone={EVALUATION_STATUS_TONES[status]} dot>
          {labels.evaluationStatus[status]}
        </Badge>
      </header>

      {primaryScore ? (
        <div className="mf-evaluation-summary__score">
          <span>{primaryScore.label ?? labels.score}</span>
          <strong>
            {primaryScore.value}
            {primaryScore.max !== undefined ? ` / ${primaryScore.max}` : null}
          </strong>
          {scorePercent !== undefined ? (
            <Progress
              value={scorePercent}
              label={labels.score}
              aria-valuetext={`${Math.round(scorePercent)}%`}
            />
          ) : null}
        </div>
      ) : null}

      {metrics.length ? (
        <ul className="mf-evaluation-summary__metrics">
          {metrics.map((metric) => (
            <li key={metric.id}>
              <span>{metric.label}</span>
              <strong>
                {metric.value}
                {metric.max !== undefined ? ` / ${metric.max}` : null}
              </strong>
              {metric.description ? <small>{metric.description}</small> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {reason ? (
        <Alert
          tone={
            status === "failed" ? "danger" : status === "warning" ? "warning" : "neutral"
          }
          title={labels.reason}
        >
          {reason}
        </Alert>
      ) : null}

      {actions ? <div className="mf-evaluation-summary__actions">{actions}</div> : null}
    </section>
  );
}

export function TraceViewer({
  spans,
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  expandedIds,
  defaultExpandedIds,
  onExpandedIdsChange,
  loading = false,
  emptyMessage,
  formatDuration = defaultDuration,
  className,
  "aria-label": ariaLabel,
  ...props
}: TraceViewerProps) {
  const { messages } = useLocale();
  const labels = messages.harness;
  const isMobile = useIsHarnessMobile();
  const [selected, setSelected] = useControllableState<string | undefined>({
    value: selectedId,
    defaultValue: defaultSelectedId,
    onChange: (spanId) => {
      onSelectedIdChange?.(spanId, spanId ? findTraceSpan(spans, spanId) : undefined);
    },
  });
  const initialExpanded = useMemo(() => {
    if (defaultExpandedIds) return defaultExpandedIds;
    const anchor = defaultSelectedId ?? spans[0]?.id;
    const ancestors = anchor ? collectSpanAncestors(spans, anchor) : [];
    return Array.from(new Set([...spans.map((span) => span.id), ...ancestors]));
  }, [defaultExpandedIds, defaultSelectedId, spans]);
  const [expanded, setExpanded] = useControllableState<string[]>({
    value: expandedIds,
    defaultValue: initialExpanded,
    onChange: onExpandedIdsChange,
  });
  const resolvedSelected = selected ?? defaultSelectedId;
  const selectedSpan = resolvedSelected
    ? findTraceSpan(spans, resolvedSelected)
    : undefined;
  const desktopSpan = selectedSpan ?? spans[0];
  const treeNodes = useMemo(
    () => traceNodes(spans, labels, formatDuration),
    [formatDuration, labels, spans],
  );

  const selectSpan = (spanId: string | undefined) => {
    setSelected(spanId);
  };

  if (loading) {
    return (
      <section
        className={cn("mf-trace-viewer", "is-loading", className)}
        aria-label={ariaLabel ?? labels.traceViewer}
        {...props}
      >
        <div className="mf-trace-viewer__status">
          <Spinner label={labels.loadingTrace} />
          <span>{labels.loadingTrace}</span>
        </div>
      </section>
    );
  }

  if (!spans.length) {
    return (
      <section
        className={cn("mf-trace-viewer", "is-empty", className)}
        aria-label={ariaLabel ?? labels.traceViewer}
        {...props}
      >
        <EmptyState
          icon={<GitBranch size={22} aria-hidden="true" />}
          title={emptyMessage ?? labels.emptyTrace}
        />
      </section>
    );
  }

  const renderTree = () => (
    <div className="mf-trace-viewer__tree-pane">
      <div className="mf-trace-viewer__pane-header">
        <span>{labels.spans}</span>
        <small>{labels.spanCount(countTraceSpans(spans))}</small>
      </div>
      <TreeView
        aria-label={labels.traceTree}
        nodes={treeNodes}
        expanded={expanded}
        onExpandedChange={setExpanded}
        selected={isMobile ? selected : (resolvedSelected ?? desktopSpan?.id)}
        onSelect={(node) => selectSpan(node.id)}
      />
    </div>
  );

  const renderDetail = (span: HarnessTraceSpan | undefined) => {
    if (!span) {
      return (
        <EmptyState
          icon={<ActivityIcon />}
          title={labels.selectSpan}
          description={labels.selectSpanDescription}
        />
      );
    }

    const tabs = [
      span.input !== undefined ? "input" : undefined,
      span.output !== undefined ? "output" : undefined,
      span.attributes?.length ? "attributes" : undefined,
      span.events?.length ? "events" : undefined,
    ].filter((tab): tab is string => Boolean(tab));

    return (
      <div className="mf-trace-viewer__detail" key={span.id}>
        <header className="mf-trace-viewer__detail-header">
          {isMobile ? (
            <Button
              size="sm"
              variant="ghost"
              leadingIcon={<ChevronLeft size={14} aria-hidden="true" />}
              onClick={() => selectSpan(undefined)}
            >
              {labels.backToSpans}
            </Button>
          ) : null}
          <span className="mf-trace-viewer__detail-icon">{SPAN_ICONS[span.type]}</span>
          <div>
            <small>{labels.spanType[span.type]}</small>
            <h3>{span.title ?? span.name}</h3>
            {span.description ? <p>{span.description}</p> : null}
          </div>
          <Badge tone={SPAN_STATUS_TONES[span.status]}>
            {labels.spanStatus[span.status]}
          </Badge>
        </header>

        <DescriptionList className="mf-trace-viewer__meta">
          <DescriptionItem label={labels.spanId}>{span.id}</DescriptionItem>
          <DescriptionItem label={labels.spanTypeLabel}>
            {labels.spanType[span.type]}
          </DescriptionItem>
          {span.offsetMs !== undefined ? (
            <DescriptionItem label={labels.offset}>
              {formatDuration(span.offsetMs)}
            </DescriptionItem>
          ) : null}
          {span.durationMs !== undefined ? (
            <DescriptionItem label={labels.duration}>
              {formatDuration(span.durationMs)}
            </DescriptionItem>
          ) : null}
        </DescriptionList>

        {span.error ? (
          <Alert tone="danger" title={labels.spanError}>
            {span.error}
          </Alert>
        ) : null}

        {tabs.length ? (
          <Tabs defaultValue={tabs[0]} className="mf-trace-viewer__tabs">
            <TabsList size="sm">
              {span.input !== undefined ? (
                <TabsTrigger value="input">{labels.input}</TabsTrigger>
              ) : null}
              {span.output !== undefined ? (
                <TabsTrigger value="output">{labels.output}</TabsTrigger>
              ) : null}
              {span.attributes?.length ? (
                <TabsTrigger value="attributes">{labels.attributes}</TabsTrigger>
              ) : null}
              {span.events?.length ? (
                <TabsTrigger value="events">{labels.events}</TabsTrigger>
              ) : null}
            </TabsList>
            {span.input !== undefined ? (
              <TabsContent value="input">
                <div className="mf-trace-viewer__payload">{span.input}</div>
              </TabsContent>
            ) : null}
            {span.output !== undefined ? (
              <TabsContent value="output">
                <div className="mf-trace-viewer__payload">{span.output}</div>
              </TabsContent>
            ) : null}
            {span.attributes?.length ? (
              <TabsContent value="attributes">
                <DescriptionList>
                  {span.attributes.map((attribute) => (
                    <DescriptionItem key={attribute.id} label={attribute.label}>
                      {attribute.value}
                    </DescriptionItem>
                  ))}
                </DescriptionList>
              </TabsContent>
            ) : null}
            {span.events?.length ? (
              <TabsContent value="events">
                <Timeline
                  items={span.events.map((event) => ({
                    id: event.id,
                    title: event.title,
                    description: event.description,
                    timestamp: event.timestamp,
                    status:
                      event.status === "error"
                        ? "danger"
                        : event.status === "warning"
                          ? "warning"
                          : event.status === "success"
                            ? "success"
                            : "default",
                    icon: event.status ? SPAN_STATUS_ICONS[event.status] : undefined,
                  }))}
                />
              </TabsContent>
            ) : null}
          </Tabs>
        ) : (
          <EmptyState
            icon={<CircleDashed size={20} aria-hidden="true" />}
            title={labels.noSpanDetails}
          />
        )}
      </div>
    );
  };

  if (isMobile) {
    return (
      <section
        className={cn("mf-trace-viewer", "mf-trace-viewer--mobile", className)}
        aria-label={ariaLabel ?? labels.traceViewer}
        {...props}
      >
        {selected ? renderDetail(selectedSpan) : renderTree()}
      </section>
    );
  }

  return (
    <section
      className={cn("mf-trace-viewer", className)}
      aria-label={ariaLabel ?? labels.traceViewer}
      {...props}
    >
      <div className="mf-trace-viewer__workspace">
        {renderTree()}
        <div className="mf-trace-viewer__detail-pane">{renderDetail(desktopSpan)}</div>
      </div>
    </section>
  );
}

function countTraceSpans(spans: HarnessTraceSpan[]): number {
  return spans.reduce(
    (count, span) => count + 1 + countTraceSpans(span.children ?? []),
    0,
  );
}

function ActivityIcon() {
  return <Timer size={21} aria-hidden="true" />;
}
