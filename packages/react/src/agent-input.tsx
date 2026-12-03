import {
  forwardRef,
  useId,
  useRef,
  useState,
  type FormEvent,
  type FormHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ArrowUp, FileText, Paperclip, SlidersHorizontal, X } from "lucide-react";
import {
  BorderBeam,
  type BorderBeamColorVariant,
  type BorderBeamSize,
} from "./motion-effects";
import { Select, type SelectOption } from "./forms";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { cn } from "./utils";

export interface AgentInputOption extends SelectOption {
  description?: ReactNode;
}

export interface AgentInputParameter {
  name: string;
  label: string;
  options: AgentInputOption[];
  defaultValue?: string;
}

export interface AgentInputSubmitPayload {
  value: string;
  model: string;
  parameters: Record<string, string>;
  files: File[];
}

export type AgentInputBeamState = BorderBeamSize | "auto" | "none";

export interface AgentInputProps extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  "defaultValue" | "onSubmit"
> {
  models?: AgentInputOption[];
  model?: string;
  defaultModel?: string;
  onModelChange?: (model: string) => void;
  parameters?: AgentInputParameter[];
  parameterValues?: Record<string, string>;
  defaultParameterValues?: Record<string, string>;
  onParameterValuesChange?: (values: Record<string, string>) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  files?: File[];
  defaultFiles?: File[];
  onFilesChange?: (files: File[]) => void;
  onSubmit: (payload: AgentInputSubmitPayload) => void | Promise<void>;
  onError?: (error: unknown) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  maxLength?: number;
  allowAttachments?: boolean;
  accept?: string;
  multipleAttachments?: boolean;
  resetOnSubmit?: boolean;
  showShortcutHint?: boolean;
  submitLabel?: string;
  textareaId?: string;
  beam?: AgentInputBeamState;
  beamColorVariant?: BorderBeamColorVariant;
  beamActive?: boolean;
  beamStrength?: number;
  "aria-label"?: string;
}

function defaultParameterState(
  parameters: AgentInputParameter[],
  explicit?: Record<string, string>,
) {
  return parameters.reduce<Record<string, string>>((result, parameter) => {
    const fallback =
      parameter.defaultValue ??
      parameter.options.find((option) => !option.disabled)?.value;
    const selected = explicit?.[parameter.name] ?? fallback;
    if (selected) result[parameter.name] = selected;
    return result;
  }, {});
}

export const AgentInput = forwardRef<HTMLFormElement, AgentInputProps>(
  (
    {
      models = [],
      model,
      defaultModel,
      onModelChange,
      parameters = [],
      parameterValues,
      defaultParameterValues,
      onParameterValuesChange,
      value,
      defaultValue = "",
      onValueChange,
      files,
      defaultFiles = [],
      onFilesChange,
      onSubmit,
      onError,
      placeholder,
      disabled = false,
      loading = false,
      maxLength,
      allowAttachments = true,
      accept,
      multipleAttachments = true,
      resetOnSubmit = true,
      showShortcutHint = true,
      submitLabel,
      textareaId,
      beam = "auto",
      beamColorVariant = "colorful",
      beamActive,
      beamStrength = 0.72,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const generatedId = useId();
    const inputId = textareaId ?? generatedId;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [submitting, setSubmitting] = useState(false);
    const [text, setText] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });
    const initialModel =
      defaultModel ?? models.find((option) => !option.disabled)?.value ?? "";
    const [selectedModel, setSelectedModel] = useControllableState({
      value: model,
      defaultValue: initialModel,
      onChange: onModelChange,
    });
    const [selectedParameters, setSelectedParameters] = useControllableState({
      value: parameterValues,
      defaultValue: defaultParameterState(parameters, defaultParameterValues),
      onChange: onParameterValuesChange,
    });
    const [selectedFiles, setSelectedFiles] = useControllableState({
      value: files,
      defaultValue: defaultFiles,
      onChange: onFilesChange,
    });
    const busy = loading || submitting;
    const canSubmit =
      !disabled && !busy && (text.trim().length > 0 || selectedFiles.length > 0);
    const modelLabel =
      models.find((option) => option.value === selectedModel)?.label ?? selectedModel;

    const appendFiles = (incoming: FileList | null) => {
      if (!incoming) return;
      const next = Array.from(incoming);
      setSelectedFiles(
        multipleAttachments ? [...selectedFiles, ...next] : next.slice(0, 1),
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const submit = async () => {
      if (!canSubmit) return;
      setSubmitting(true);
      try {
        await onSubmit({
          value: text.trim(),
          model: selectedModel,
          parameters: { ...selectedParameters },
          files: [...selectedFiles],
        });
        if (resetOnSubmit) {
          setText("");
          setSelectedFiles([]);
        }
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

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault();
        void submit();
      }
    };

    const composer = (
      <form
        ref={ref}
        className={cn("mf-agent-input", className)}
        aria-label={ariaLabel ?? messages.agentInput.placeholder}
        aria-busy={busy || undefined}
        data-disabled={disabled || undefined}
        data-loading={busy || undefined}
        onSubmit={handleSubmit}
        {...props}
      >
        <label htmlFor={inputId} className="mf-visually-hidden">
          {ariaLabel ?? messages.agentInput.placeholder}
        </label>
        <textarea
          id={inputId}
          className="mf-agent-input__field"
          value={text}
          placeholder={placeholder ?? messages.agentInput.placeholder}
          disabled={disabled || busy}
          maxLength={maxLength}
          rows={3}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
        />

        {selectedFiles.length ? (
          <ul className="mf-agent-input__files" aria-label={messages.forms.selectedFiles}>
            {selectedFiles.map((file, index) => (
              <li key={`${file.name}-${file.lastModified}-${index}`}>
                <FileText size={13} aria-hidden="true" />
                <span>{file.name}</span>
                <button
                  type="button"
                  aria-label={messages.agentInput.removeAttachment(file.name)}
                  disabled={disabled || busy}
                  onClick={() =>
                    setSelectedFiles(
                      selectedFiles.filter((_, fileIndex) => fileIndex !== index),
                    )
                  }
                >
                  <X size={11} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mf-agent-input__toolbar">
          <div className="mf-agent-input__controls">
            {models.length ? (
              <Select
                className="mf-agent-input__select mf-agent-input__model"
                value={selectedModel}
                onValueChange={setSelectedModel}
                options={models}
                aria-label={`${messages.agentInput.modelLabel}: ${modelLabel}`}
                disabled={disabled || busy}
              />
            ) : null}

            {parameters.map((parameter) => {
              const selectedValue =
                selectedParameters[parameter.name] ??
                parameter.defaultValue ??
                parameter.options.find((option) => !option.disabled)?.value ??
                "";
              const selectedLabel =
                parameter.options.find((option) => option.value === selectedValue)
                  ?.label ?? selectedValue;
              return (
                <div className="mf-agent-input__parameter" key={parameter.name}>
                  <SlidersHorizontal
                    className="mf-agent-input__parameter-icon"
                    size={13}
                    aria-hidden="true"
                  />
                  <Select
                    className="mf-agent-input__select"
                    value={selectedValue}
                    onValueChange={(next) =>
                      setSelectedParameters({
                        ...selectedParameters,
                        [parameter.name]: next,
                      })
                    }
                    options={parameter.options}
                    aria-label={`${parameter.label}: ${selectedLabel}`}
                    disabled={disabled || busy}
                  />
                </div>
              );
            })}

            {allowAttachments ? (
              <>
                <input
                  ref={fileInputRef}
                  className="mf-agent-input__file-native"
                  type="file"
                  accept={accept}
                  multiple={multipleAttachments}
                  tabIndex={-1}
                  aria-label={messages.agentInput.chooseAttachment}
                  disabled={disabled || busy}
                  onChange={(event) => appendFiles(event.target.files)}
                />
                <button
                  type="button"
                  className="mf-agent-input__tool"
                  aria-label={messages.agentInput.attachFile}
                  disabled={disabled || busy}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip size={15} aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          <div className="mf-agent-input__actions">
            {showShortcutHint ? (
              <span className="mf-agent-input__hint">
                {messages.agentInput.shortcutHint}
              </span>
            ) : null}
            {maxLength ? (
              <span className="mf-agent-input__count">
                {text.length}/{maxLength}
              </span>
            ) : null}
            <button
              type="submit"
              className="mf-agent-input__send"
              aria-label={
                busy
                  ? messages.agentInput.sending
                  : (submitLabel ?? messages.agentInput.send)
              }
              disabled={!canSubmit}
            >
              {busy ? (
                <span className="mf-agent-input__spinner" aria-hidden="true" />
              ) : (
                <ArrowUp size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </form>
    );

    if (beam === "none") return composer;
    const beamSize = beam === "auto" ? "pulse-inner" : beam;
    return (
      <BorderBeam
        className="mf-agent-input-beam"
        size={beamSize}
        colorVariant={beamColorVariant}
        active={beamActive ?? (beam === "auto" ? busy : true)}
        strength={beamStrength}
      >
        {composer}
      </BorderBeam>
    );
  },
);
AgentInput.displayName = "AgentInput";
