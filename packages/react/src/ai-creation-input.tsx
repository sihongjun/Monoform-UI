import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type FormHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ArrowUp,
  AtSign,
  ChevronDown,
  ImagePlus,
  Images,
  Lock,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import { Button, IconButton, SegmentedControl } from "./actions";
import { EmptyState } from "./feedback";
import { NumberInput, Select } from "./forms";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { Popover, PopoverContent, PopoverTrigger } from "./overlays";
import { cn } from "./utils";

export type AICreationRatio =
  "smart" | "1:1" | "9:16" | "16:9" | "3:4" | "4:3" | "2:3" | "3:2" | "9:21" | "21:9";

export interface AICreationModeOption {
  value: string;
  label: string;
  description?: string;
}

export interface AICreationModelOption {
  value: string;
  label: string;
  description?: string;
  premium?: boolean;
}

export interface AICreationRatioOption {
  value: AICreationRatio;
  label: string;
}

export interface AICreationResolutionOption {
  value: string;
  label: string;
  baseSize?: number;
}

export interface AICreationReferenceOption {
  id: string;
  label: string;
  description?: string;
  thumbnail?: ReactNode;
}

export interface AICreationCost {
  remaining: number;
  total: number;
}

export interface AICreationDraft {
  prompt: string;
  mode: string;
  model: string;
  ratio: AICreationRatio;
  resolution: string;
  width: number;
  height: number;
  lockAspectRatio: boolean;
  count: number;
  referenceIds: string[];
  files: File[];
}

export interface AICreationInputProps extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  "defaultValue" | "onSubmit"
> {
  modes?: AICreationModeOption[];
  models?: AICreationModelOption[];
  ratios?: AICreationRatioOption[];
  resolutions?: AICreationResolutionOption[];
  references?: AICreationReferenceOption[];
  value?: AICreationDraft;
  defaultValue?: Partial<AICreationDraft>;
  onValueChange?: (value: AICreationDraft) => void;
  onSubmit: (value: AICreationDraft) => void | Promise<void>;
  onError?: (error: unknown) => void;
  onCreateReference?: () => void;
  cost?: AICreationCost;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  maxFiles?: number;
  maxCount?: number;
  accept?: string;
  resetOnSubmit?: boolean;
  submitLabel?: string;
  "aria-label"?: string;
}

export const aiCreationRatios: AICreationRatioOption[] = [
  { value: "smart", label: "智能" },
  { value: "1:1", label: "1:1" },
  { value: "9:16", label: "9:16" },
  { value: "16:9", label: "16:9" },
  { value: "3:4", label: "3:4" },
  { value: "4:3", label: "4:3" },
  { value: "2:3", label: "2:3" },
  { value: "3:2", label: "3:2" },
  { value: "9:21", label: "9:21" },
  { value: "21:9", label: "21:9" },
];

export const aiCreationResolutions: AICreationResolutionOption[] = [
  { value: "1.5K", label: "1.5K", baseSize: 1536 },
  { value: "2K", label: "2K", baseSize: 2048 },
  { value: "4K", label: "4K", baseSize: 4096 },
];

const defaultModes: AICreationModeOption[] = [
  { value: "image", label: "图片生成" },
  { value: "video", label: "视频生成" },
];

const defaultModels: AICreationModelOption[] = [
  { value: "standard", label: "通用模型" },
  { value: "pro", label: "专业模型", premium: true },
];

function ratioValue(ratio: AICreationRatio) {
  if (ratio === "smart") return 1;
  const [width, height] = ratio.split(":").map(Number);
  return (width ?? 1) / (height ?? 1);
}

function dimensionsForRatio(ratio: AICreationRatio, baseSize: number) {
  const aspect = ratioValue(ratio);
  return aspect >= 1
    ? { width: baseSize, height: Math.max(1, Math.round(baseSize / aspect)) }
    : { width: Math.max(1, Math.round(baseSize * aspect)), height: baseSize };
}

function initialDraft(
  modes: AICreationModeOption[],
  models: AICreationModelOption[],
  defaultValue?: Partial<AICreationDraft>,
): AICreationDraft {
  const ratio = defaultValue?.ratio ?? "1:1";
  const resolution = defaultValue?.resolution ?? "2K";
  const resolutionOption = aiCreationResolutions.find(
    (option) => option.value === resolution,
  );
  const dimensions =
    defaultValue?.width && defaultValue?.height
      ? { width: defaultValue.width, height: defaultValue.height }
      : dimensionsForRatio(ratio, resolutionOption?.baseSize ?? 2048);
  return {
    prompt: defaultValue?.prompt ?? "",
    mode: defaultValue?.mode ?? modes[0]?.value ?? "image",
    model: defaultValue?.model ?? models[0]?.value ?? "standard",
    ratio,
    resolution,
    width: dimensions.width,
    height: dimensions.height,
    lockAspectRatio: defaultValue?.lockAspectRatio ?? true,
    count: defaultValue?.count ?? 1,
    referenceIds: defaultValue?.referenceIds ?? [],
    files: defaultValue?.files ?? [],
  };
}

function fileKey(file: File) {
  return `${file.name}:${file.lastModified}:${file.size}`;
}

function matchesAccept(file: File, accept?: string) {
  const tokens = accept
    ?.split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens?.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

export const AICreationInput = forwardRef<HTMLFormElement, AICreationInputProps>(
  (
    {
      modes = defaultModes,
      models = defaultModels,
      ratios = aiCreationRatios,
      resolutions = aiCreationResolutions,
      references = [],
      value,
      defaultValue,
      onValueChange,
      onSubmit,
      onError,
      onCreateReference,
      cost,
      placeholder,
      disabled = false,
      loading = false,
      maxFiles = 4,
      maxCount = 4,
      accept = "image/*",
      resetOnSubmit = true,
      submitLabel,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const copy = messages.aiCreationInput;
    const textareaId = useId();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [submitting, setSubmitting] = useState(false);
    const [outputOpen, setOutputOpen] = useState(false);
    const [countOpen, setCountOpen] = useState(false);
    const [mentionOpen, setMentionOpen] = useState(false);
    const [mentionQuery, setMentionQuery] = useState("");
    const [mentionStart, setMentionStart] = useState(0);
    const [mentionEnd, setMentionEnd] = useState(0);
    const [activeReference, setActiveReference] = useState(0);
    const [filePreviews, setFilePreviews] = useState<Record<string, string>>({});
    const [draft, setDraft] = useControllableState({
      value,
      defaultValue: initialDraft(modes, models, defaultValue),
      onChange: onValueChange,
    });
    const busy = loading || submitting;
    const selectedMode = modes.find((option) => option.value === draft.mode);
    const selectedModel = models.find((option) => option.value === draft.model);
    const selectedResolution = resolutions.find(
      (option) => option.value === draft.resolution,
    );
    const filteredReferences = useMemo(() => {
      const query = mentionQuery.trim().toLocaleLowerCase();
      return references.filter(
        (reference) =>
          !query ||
          `${reference.label} ${reference.description ?? ""}`
            .toLocaleLowerCase()
            .includes(query),
      );
    }, [mentionQuery, references]);
    const canSubmit =
      !disabled &&
      !busy &&
      (draft.prompt.trim().length > 0 ||
        draft.files.length > 0 ||
        draft.referenceIds.length > 0);

    useEffect(() => {
      if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
        setFilePreviews({});
        return;
      }
      const next = draft.files.reduce<Record<string, string>>((result, file) => {
        result[fileKey(file)] = URL.createObjectURL(file);
        return result;
      }, {});
      setFilePreviews(next);
      return () => {
        Object.values(next).forEach((url) => URL.revokeObjectURL(url));
      };
    }, [draft.files]);

    const update = (patch: Partial<AICreationDraft>) => setDraft({ ...draft, ...patch });

    const applyOutput = (ratio: AICreationRatio, resolution: string) => {
      const base = resolutions.find((option) => option.value === resolution)?.baseSize;
      update({
        ratio,
        resolution,
        ...(base ? dimensionsForRatio(ratio, base) : {}),
      });
    };

    const updateDimension = (axis: "width" | "height", next: number) => {
      const safe = Math.max(1, Math.round(next));
      if (!draft.lockAspectRatio) {
        update({ [axis]: safe, resolution: "custom" });
        return;
      }
      const aspect = draft.width / draft.height;
      update({
        width: axis === "width" ? safe : Math.max(1, Math.round(safe * aspect)),
        height: axis === "height" ? safe : Math.max(1, Math.round(safe / aspect)),
        resolution: "custom",
      });
    };

    const appendFiles = (incoming: FileList | null) => {
      if (!incoming) return;
      const allowed = Array.from(incoming).filter(
        (file) => matchesAccept(file, accept) && file.size <= 10 * 1024 * 1024,
      );
      update({ files: [...draft.files, ...allowed].slice(0, maxFiles) });
      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const openMentions = () => {
      setMentionStart(draft.prompt.length);
      setMentionEnd(draft.prompt.length);
      setMentionQuery("");
      setActiveReference(0);
      setMentionOpen(true);
    };

    const handlePromptChange = (next: string, caret: number) => {
      update({ prompt: next });
      const beforeCaret = next.slice(0, caret);
      const match = beforeCaret.match(/(?:^|\s)@([^\s@]*)$/);
      if (!match) {
        setMentionOpen(false);
        return;
      }
      const query = match[1] ?? "";
      setMentionQuery(query);
      setMentionStart(caret - query.length - 1);
      setMentionEnd(caret);
      setActiveReference(0);
      setMentionOpen(true);
    };

    const selectReference = (reference: AICreationReferenceOption) => {
      const before = draft.prompt.slice(0, mentionStart).replace(/\s+$/, "");
      const after = draft.prompt.slice(mentionEnd).replace(/^\s+/, "");
      const token = `@${reference.label}`;
      const nextPrompt = `${before}${before ? " " : ""}${token}${
        after ? ` ${after}` : ""
      }`;
      update({
        prompt: nextPrompt,
        referenceIds: draft.referenceIds.includes(reference.id)
          ? draft.referenceIds
          : [...draft.referenceIds, reference.id],
      });
      setMentionOpen(false);
    };

    const submit = async () => {
      if (!canSubmit) return;
      setSubmitting(true);
      try {
        await onSubmit(draft);
        if (resetOnSubmit) setDraft(initialDraft(modes, models, defaultValue));
      } catch (error) {
        onError?.(error);
      } finally {
        setSubmitting(false);
      }
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void submit();
    };

    const handlePromptKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (mentionOpen) {
        if (event.key === "Escape") {
          event.preventDefault();
          setMentionOpen(false);
          return;
        }
        if (filteredReferences.length && event.key === "ArrowDown") {
          event.preventDefault();
          setActiveReference((index) => (index + 1) % filteredReferences.length);
          return;
        }
        if (filteredReferences.length && event.key === "ArrowUp") {
          event.preventDefault();
          setActiveReference(
            (index) =>
              (index - 1 + filteredReferences.length) % filteredReferences.length,
          );
          return;
        }
        if (filteredReferences.length && event.key === "Enter") {
          event.preventDefault();
          selectReference(filteredReferences[activeReference]!);
          return;
        }
        if (event.key === "Enter") {
          event.preventDefault();
          return;
        }
      }
      if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        void submit();
      }
    };

    return (
      <form
        ref={ref}
        className={cn(
          "mf-creation-input",
          disabled && "is-disabled",
          busy && "is-loading",
          className,
        )}
        aria-label={ariaLabel ?? copy.label}
        aria-busy={busy || undefined}
        onSubmit={handleSubmit}
        {...props}
      >
        <div className="mf-creation-input__composer">
          <div className="mf-creation-input__media">
            <input
              ref={fileInputRef}
              className="mf-creation-input__file-input"
              type="file"
              accept={accept}
              multiple
              disabled={disabled || busy}
              aria-label={copy.chooseFiles}
              onChange={(event) => appendFiles(event.target.files)}
            />
            {draft.files.map((file, index) => {
              const preview = filePreviews[fileKey(file)];
              return (
                <div className="mf-creation-input__media-item" key={fileKey(file)}>
                  {preview ? (
                    <img src={preview} alt="" />
                  ) : (
                    <ImagePlus size={18} aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    aria-label={copy.removeFile(file.name)}
                    disabled={disabled || busy}
                    onClick={() =>
                      update({
                        files: draft.files.filter((_, fileIndex) => fileIndex !== index),
                      })
                    }
                  >
                    <X size={11} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
            {draft.files.length < maxFiles ? (
              <button
                type="button"
                className="mf-creation-input__upload"
                aria-label={copy.addFile}
                disabled={disabled || busy}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={18} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="mf-creation-input__prompt">
            <label className="mf-visually-hidden" htmlFor={textareaId}>
              {copy.prompt}
            </label>
            <textarea
              id={textareaId}
              className="mf-creation-input__textarea"
              value={draft.prompt}
              placeholder={placeholder ?? copy.placeholder}
              disabled={disabled || busy}
              rows={3}
              onChange={(event) =>
                handlePromptChange(
                  event.target.value,
                  event.target.selectionStart ?? event.target.value.length,
                )
              }
              onKeyDown={handlePromptKeyDown}
            />
          </div>
        </div>

        <div className="mf-creation-input__toolbar">
          <div className="mf-creation-input__controls">
            <Select
              className="mf-creation-input__select mf-creation-input__mode"
              value={draft.mode}
              onValueChange={(mode) => update({ mode })}
              options={modes}
              aria-label={`${copy.mode}: ${selectedMode?.label ?? draft.mode}`}
              disabled={disabled || busy}
            />
            <Select
              className="mf-creation-input__select mf-creation-input__model"
              value={draft.model}
              onValueChange={(model) => update({ model })}
              options={models}
              aria-label={`${copy.model}: ${selectedModel?.label ?? draft.model}`}
              disabled={disabled || busy}
            />

            <Popover open={outputOpen} onOpenChange={setOutputOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className="mf-creation-input__trigger"
                  leadingIcon={<RatioIcon ratio={draft.ratio} />}
                  trailingIcon={<ChevronDown size={12} aria-hidden="true" />}
                  disabled={disabled || busy}
                >
                  {ratios.find((option) => option.value === draft.ratio)?.label ??
                    draft.ratio}
                  {" · "}
                  {draft.resolution === "custom"
                    ? copy.custom
                    : (selectedResolution?.label ?? draft.resolution)}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                side="top"
                className="mf-creation-input__output-panel"
              >
                <div className="mf-creation-input__panel-section">
                  <strong>{copy.ratio}</strong>
                  <div
                    className="mf-creation-input__ratios"
                    role="radiogroup"
                    aria-label={copy.ratio}
                  >
                    {ratios.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className="mf-creation-input__ratio-option"
                        role="radio"
                        aria-checked={draft.ratio === option.value}
                        onClick={() => applyOutput(option.value, draft.resolution)}
                      >
                        <RatioIcon ratio={option.value} />
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mf-creation-input__panel-section">
                  <strong>{copy.resolution}</strong>
                  <SegmentedControl
                    aria-label={copy.resolution}
                    value={draft.resolution}
                    onValueChange={(resolution) => applyOutput(draft.ratio, resolution)}
                    options={[
                      ...resolutions.map((option) => ({
                        value: option.value,
                        label: option.label,
                      })),
                      { value: "custom", label: copy.custom },
                    ]}
                  />
                </div>
                <div className="mf-creation-input__dimensions">
                  <div className="mf-creation-input__dimension-field">
                    <span>W</span>
                    <NumberInput
                      aria-label={copy.width}
                      value={draft.width}
                      min={64}
                      max={8192}
                      onValueChange={(width) => updateDimension("width", width)}
                    />
                  </div>
                  <button
                    type="button"
                    className="mf-creation-input__lock"
                    aria-label={copy.lockRatio}
                    aria-pressed={draft.lockAspectRatio}
                    onClick={() => update({ lockAspectRatio: !draft.lockAspectRatio })}
                  >
                    {draft.lockAspectRatio ? (
                      <Lock size={15} aria-hidden="true" />
                    ) : (
                      <Unlock size={15} aria-hidden="true" />
                    )}
                  </button>
                  <div className="mf-creation-input__dimension-field">
                    <span>H</span>
                    <NumberInput
                      aria-label={copy.height}
                      value={draft.height}
                      min={64}
                      max={8192}
                      onValueChange={(height) => updateDimension("height", height)}
                    />
                  </div>
                  <span className="mf-creation-input__unit">PX</span>
                </div>
              </PopoverContent>
            </Popover>

            <Popover open={countOpen} onOpenChange={setCountOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className="mf-creation-input__trigger"
                  leadingIcon={<Images size={14} aria-hidden="true" />}
                  trailingIcon={<ChevronDown size={12} aria-hidden="true" />}
                  disabled={disabled || busy}
                >
                  {copy.countValue(draft.count)}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                side="top"
                className="mf-creation-input__count-panel"
              >
                <strong>{copy.count}</strong>
                <SegmentedControl
                  aria-label={copy.count}
                  value={String(draft.count)}
                  onValueChange={(count) => {
                    update({ count: Number(count) });
                    setCountOpen(false);
                  }}
                  options={Array.from(
                    { length: Math.max(1, Math.min(4, maxCount)) },
                    (_, index) => ({
                      value: String(index + 1),
                      label: String(index + 1),
                    }),
                  )}
                />
              </PopoverContent>
            </Popover>

            <Popover open={mentionOpen} onOpenChange={setMentionOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className="mf-creation-input__trigger mf-creation-input__mention-trigger"
                  leadingIcon={<AtSign size={14} aria-hidden="true" />}
                  aria-label={copy.mention}
                  disabled={disabled || busy}
                  onClick={openMentions}
                >
                  {copy.mention}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                side="top"
                className="mf-creation-input__mention-panel"
              >
                <strong>{copy.references}</strong>
                {filteredReferences.length ? (
                  <div
                    className="mf-creation-input__reference-list"
                    role="listbox"
                    aria-label={copy.references}
                  >
                    {filteredReferences.map((reference, index) => (
                      <button
                        key={reference.id}
                        type="button"
                        role="option"
                        aria-selected={index === activeReference}
                        onMouseEnter={() => setActiveReference(index)}
                        onClick={() => selectReference(reference)}
                      >
                        <span className="mf-creation-input__reference-thumb">
                          {reference.thumbnail ?? (
                            <Sparkles size={14} aria-hidden="true" />
                          )}
                        </span>
                        <span>
                          <strong>{reference.label}</strong>
                          {reference.description ? (
                            <small>{reference.description}</small>
                          ) : null}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title={copy.noReferences}
                    description={copy.noReferencesDescription}
                    action={
                      onCreateReference ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setMentionOpen(false);
                            onCreateReference();
                          }}
                        >
                          {copy.createReference}
                        </Button>
                      ) : undefined
                    }
                  />
                )}
              </PopoverContent>
            </Popover>
          </div>

          <div className="mf-creation-input__actions">
            {cost ? (
              <span className="mf-creation-input__cost" aria-label={copy.credits}>
                <Sparkles size={12} aria-hidden="true" />
                <strong>{cost.remaining}</strong>
                <span>/{cost.total}</span>
              </span>
            ) : null}
            <IconButton
              type="submit"
              label={busy ? copy.sending : (submitLabel ?? copy.send)}
              variant="primary"
              className="mf-creation-input__send"
              loading={busy}
              disabled={!canSubmit}
            >
              <ArrowUp size={16} aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </form>
    );
  },
);
AICreationInput.displayName = "AICreationInput";

function RatioIcon({ ratio }: { ratio: AICreationRatio }) {
  if (ratio === "smart") {
    return (
      <span className="mf-creation-input__ratio-icon is-smart" aria-hidden="true">
        <span />
      </span>
    );
  }
  const aspect = ratioValue(ratio);
  const width = aspect >= 1 ? 16 : Math.max(7, 16 * aspect);
  const height = aspect >= 1 ? Math.max(7, 16 / aspect) : 16;
  return (
    <span
      className="mf-creation-input__ratio-icon"
      aria-hidden="true"
      style={{ width, height }}
    />
  );
}
