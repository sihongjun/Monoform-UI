import {
  forwardRef,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  FileUp,
  FolderTree,
  Search,
  X,
} from "lucide-react";
import { Checkbox } from "./forms";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { Popover, PopoverContent, PopoverTrigger } from "./overlays";
import { controlSizeClass, type ControlSize } from "./sizes";
import { cn } from "./utils";
import type { ComboboxOption } from "./advanced-forms";

export interface InputGroupProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "prefix" | "size"
> {
  prefix?: ReactNode;
  suffix?: ReactNode;
  invalid?: boolean;
  size?: ControlSize;
}

export const InputGroup = forwardRef<HTMLInputElement, InputGroupProps>(
  ({ prefix, suffix, invalid, disabled, size, className, ...props }, ref) => (
    <div
      className={cn(
        "mf-input-group",
        controlSizeClass(size),
        invalid && "mf-input-group--invalid",
        disabled && "is-disabled",
        className,
      )}
    >
      {prefix ? <span className="mf-input-group__affix">{prefix}</span> : null}
      <input
        ref={ref}
        className="mf-input-group__input"
        disabled={disabled}
        aria-invalid={invalid || undefined}
        {...props}
      />
      {suffix ? <span className="mf-input-group__affix">{suffix}</span> : null}
    </div>
  ),
);
InputGroup.displayName = "InputGroup";

export interface CheckboxGroupOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps extends Omit<
  HTMLAttributes<HTMLFieldSetElement>,
  "defaultValue" | "onChange"
> {
  options: CheckboxGroupOption[];
  label?: ReactNode;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  direction?: "vertical" | "horizontal";
  size?: ControlSize;
}

export function CheckboxGroup({
  options,
  label,
  value,
  defaultValue = [],
  onValueChange,
  disabled,
  size,
  direction = "vertical",
  className,
  ...props
}: CheckboxGroupProps) {
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  return (
    <fieldset
      className={cn(
        "mf-checkbox-group",
        controlSizeClass(size),
        `mf-checkbox-group--${direction}`,
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {label ? <legend className="mf-checkbox-group__legend">{label}</legend> : null}
      {options.map((option) => {
        const checked = selected.includes(option.value);
        return (
          <Checkbox
            key={option.value}
            checked={checked}
            size={size}
            disabled={disabled || option.disabled}
            onCheckedChange={(next) => {
              setSelected((current) =>
                next
                  ? [...current.filter((item) => item !== option.value), option.value]
                  : current.filter((item) => item !== option.value),
              );
            }}
          >
            <span className="mf-checkbox-group__copy">
              <span>{option.label}</span>
              {option.description ? <small>{option.description}</small> : null}
            </span>
          </Checkbox>
        );
      })}
    </fieldset>
  );
}

function clampValue(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "onChange" | "size"
> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  formatValue?: (value: number) => ReactNode;
  size?: ControlSize;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      min = 0,
      max = 100,
      step = 1,
      formatValue = (current) => current,
      disabled,
      size,
      className,
      ...props
    },
    ref,
  ) => {
    const lower = Number(min);
    const upper = Number(max);
    const [currentValue, setCurrentValue] = useControllableState({
      value,
      defaultValue: defaultValue ?? lower,
      onChange: onValueChange,
    });
    const progress =
      upper === lower ? 0 : ((currentValue - lower) / (upper - lower)) * 100;

    return (
      <div
        className={cn(
          "mf-slider",
          controlSizeClass(size),
          disabled && "is-disabled",
          className,
        )}
      >
        <input
          ref={ref}
          type="range"
          className="mf-slider__input"
          value={currentValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-valuetext={String(formatValue(currentValue))}
          style={{ "--mf-slider-progress": `${progress}%` } as CSSProperties}
          onChange={(event) => setCurrentValue(Number(event.target.value))}
          {...props}
        />
        <output className="mf-slider__output">{formatValue(currentValue)}</output>
      </div>
    );
  },
);
Slider.displayName = "Slider";

export interface RangeSliderValue {
  start: number;
  end: number;
}

export interface RangeSliderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange"
> {
  value?: RangeSliderValue;
  defaultValue?: RangeSliderValue;
  onValueChange?: (value: RangeSliderValue) => void;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (value: number) => ReactNode;
  disabled?: boolean;
  "aria-label"?: string;
  size?: ControlSize;
}

export function RangeSlider({
  value,
  defaultValue = { start: 0, end: 100 },
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = (current) => current,
  disabled,
  size,
  className,
  "aria-label": ariaLabel,
  ...props
}: RangeSliderProps) {
  const { messages } = useLocale();
  const resolvedAriaLabel = ariaLabel ?? messages.forms.options;
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const start = clampValue(Math.min(current.start, current.end), min, max);
  const end = clampValue(Math.max(current.start, current.end), min, max);
  const startProgress = max === min ? 0 : ((start - min) / (max - min)) * 100;
  const endProgress = max === min ? 0 : ((end - min) / (max - min)) * 100;

  return (
    <div
      className={cn(
        "mf-range-slider",
        controlSizeClass(size),
        disabled && "is-disabled",
        className,
      )}
      role="group"
      aria-label={resolvedAriaLabel}
      {...props}
    >
      <div
        className="mf-range-slider__track"
        style={
          {
            "--mf-range-start": `${startProgress}%`,
            "--mf-range-end": `${endProgress}%`,
          } as CSSProperties
        }
      >
        <input
          type="range"
          className="mf-range-slider__input"
          value={start}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-label={messages.forms.rangeMinimum(resolvedAriaLabel)}
          aria-valuetext={String(formatValue(start))}
          onChange={(event) =>
            setCurrent({
              start: Math.min(Number(event.target.value), end),
              end,
            })
          }
        />
        <input
          type="range"
          className="mf-range-slider__input"
          value={end}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-label={messages.forms.rangeMaximum(resolvedAriaLabel)}
          aria-valuetext={String(formatValue(end))}
          onChange={(event) =>
            setCurrent({
              start,
              end: Math.max(Number(event.target.value), start),
            })
          }
        />
      </div>
      <div className="mf-range-slider__values" aria-hidden="true">
        <output>{formatValue(start)}</output>
        <span>to</span>
        <output>{formatValue(end)}</output>
      </div>
    </div>
  );
}

export interface AutocompleteProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onOptionSelect?: (option: ComboboxOption) => void;
  placeholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  size?: ControlSize;
}

export function Autocomplete({
  options,
  value,
  defaultValue = "",
  onValueChange,
  onOptionSelect,
  placeholder,
  emptyMessage,
  disabled,
  size,
  className,
  name,
  ...ariaProps
}: AutocompleteProps) {
  const { messages } = useLocale();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [currentValue, setCurrentValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const normalized = currentValue.trim().toLocaleLowerCase();
  const filtered = useMemo(
    () =>
      options.filter((option) => {
        if (!normalized) return true;
        return (
          option.label.toLocaleLowerCase().includes(normalized) ||
          option.description?.toLocaleLowerCase().includes(normalized)
        );
      }),
    [normalized, options],
  );

  const selectOption = (option: ComboboxOption) => {
    if (option.disabled) return;
    setCurrentValue(option.label);
    onOptionSelect?.(option);
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(filtered.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter" && open && filtered[activeIndex]) {
      event.preventDefault();
      selectOption(filtered[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <input
          type="text"
          role="combobox"
          className={cn("mf-autocomplete__input", controlSizeClass(size), className)}
          value={currentValue}
          placeholder={placeholder ?? messages.forms.startTyping}
          disabled={disabled}
          name={name}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open && !disabled}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={
            open && filtered[activeIndex]
              ? `${listId}-${filtered[activeIndex].value}`
              : undefined
          }
          onChange={(event) => {
            setCurrentValue(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          {...ariaProps}
        />
      </PopoverTrigger>
      <PopoverContent className="mf-autocomplete__content" align="start">
        <div className="mf-autocomplete__header">
          <Search size={13} aria-hidden="true" />
          <span>{messages.forms.suggestions}</span>
        </div>
        <div className="mf-combobox__options" id={listId} role="listbox">
          {filtered.length ? (
            filtered.map((option, index) => (
              <button
                id={`${listId}-${option.value}`}
                key={option.value}
                type="button"
                role="option"
                aria-selected={currentValue === option.label}
                className={cn(
                  "mf-combobox__option",
                  index === activeIndex && "is-active",
                )}
                disabled={option.disabled}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectOption(option)}
              >
                <span className="mf-combobox__option-copy">
                  <span>{option.label}</span>
                  {option.description ? <small>{option.description}</small> : null}
                </span>
                {currentValue === option.label ? (
                  <Check size={13} aria-hidden="true" />
                ) : null}
              </button>
            ))
          ) : (
            <div className="mf-combobox__empty">
              {emptyMessage ?? messages.forms.noMatchingOptions}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export interface TreeNode {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  children?: TreeNode[];
}

export interface TreeSelectProps {
  nodes: TreeNode[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string, node: TreeNode) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  defaultExpanded?: string[];
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  size?: ControlSize;
}

interface FlatTreeNode extends TreeNode {
  level: number;
  parentValues: string[];
}

function findNode(nodes: TreeNode[], value: string): TreeNode | undefined {
  for (const node of nodes) {
    if (node.value === value) return node;
    const nested = node.children ? findNode(node.children, value) : undefined;
    if (nested) return nested;
  }
  return undefined;
}

function findNodePath(
  nodes: TreeNode[],
  value: string,
  path: TreeNode[] = [],
): TreeNode[] {
  for (const node of nodes) {
    const nextPath = [...path, node];
    if (node.value === value) return nextPath;
    if (node.children) {
      const nested = findNodePath(node.children, value, nextPath);
      if (nested.length) return nested;
    }
  }
  return [];
}

function filterTree(nodes: TreeNode[], query: string): TreeNode[] {
  if (!query) return nodes;
  return nodes.flatMap((node) => {
    const children = node.children ? filterTree(node.children, query) : [];
    const matches =
      node.label.toLocaleLowerCase().includes(query) ||
      node.description?.toLocaleLowerCase().includes(query);
    if (!matches && !children.length) return [];
    return [{ ...node, children: children.length ? children : node.children }];
  });
}

function flattenTree(nodes: TreeNode[], expanded: Set<string>, forceOpen = false) {
  const result: FlatTreeNode[] = [];
  const visit = (items: TreeNode[], level: number, parents: string[]) => {
    items.forEach((node) => {
      result.push({ ...node, level, parentValues: parents });
      if (node.children?.length && (forceOpen || expanded.has(node.value))) {
        visit(node.children, level + 1, [...parents, node.value]);
      }
    });
  };
  visit(nodes, 1, []);
  return result;
}

export function TreeSelect({
  nodes,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  disabled,
  size,
  defaultExpanded = [],
  className,
  ...ariaProps
}: TreeSelectProps) {
  const { messages } = useLocale();
  const treeId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: (next) => {
      const node = next ? findNode(nodes, next) : undefined;
      if (next && node) onValueChange?.(next, node);
    },
  });
  const [expanded, setExpanded] = useState(() => new Set(defaultExpanded));
  const selectedNode = selected ? findNode(nodes, selected) : undefined;
  const selectedPath = selected ? findNodePath(nodes, selected) : [];
  const visibleLabel = selectedNode
    ? selectedPath.map((node) => node.label).join(" / ")
    : (placeholder ?? messages.forms.selectNode);
  const accessibleLabel = ariaProps["aria-label"]
    ? `${ariaProps["aria-label"]}: ${visibleLabel}`
    : undefined;
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredNodes = useMemo(
    () => filterTree(nodes, normalizedQuery),
    [nodes, normalizedQuery],
  );
  const visibleNodes = useMemo(
    () => flattenTree(filteredNodes, expanded, Boolean(normalizedQuery)),
    [expanded, filteredNodes, normalizedQuery],
  );

  const focusItem = (index: number) => {
    const bounded = clampValue(index, 0, Math.max(0, visibleNodes.length - 1));
    setActiveIndex(bounded);
    itemRefs.current.get(visibleNodes[bounded]?.value)?.focus();
  };

  const toggleExpanded = (node: TreeNode) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(node.value)) next.delete(node.value);
      else next.add(node.value);
      return next;
    });
  };

  const selectNode = (node: TreeNode) => {
    if (node.disabled) return;
    setSelected(node.value);
    setOpen(false);
  };

  const handleTreeKeyDown = (event: KeyboardEvent<HTMLButtonElement>, node: TreeNode) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusItem(activeIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusItem(activeIndex - 1);
    } else if (event.key === "ArrowRight" && node.children?.length) {
      event.preventDefault();
      if (!expanded.has(node.value)) toggleExpanded(node);
    } else if (event.key === "ArrowLeft" && node.children?.length) {
      event.preventDefault();
      if (expanded.has(node.value)) toggleExpanded(node);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectNode(node);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <Popover
      open={open && !disabled}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setQuery("");
          setActiveIndex(0);
        }
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn("mf-tree-select__trigger", controlSizeClass(size), className)}
          disabled={disabled}
          aria-haspopup="tree"
          aria-expanded={open && !disabled}
          {...ariaProps}
          aria-label={accessibleLabel}
        >
          <FolderTree size={14} aria-hidden="true" />
          <span className={cn(!selectedNode && "is-placeholder")}>{visibleLabel}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="mf-tree-select__content" align="start">
        <label className="mf-tree-select__search">
          <Search size={13} aria-hidden="true" />
          <span className="mf-visually-hidden">{messages.forms.searchNodes}</span>
          <input
            autoFocus
            value={query}
            placeholder={searchPlaceholder ?? messages.forms.searchNodes}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
          />
        </label>
        <div
          id={treeId}
          className="mf-tree-select__tree"
          role="tree"
          aria-label={ariaProps["aria-label"] ?? messages.forms.options}
        >
          {visibleNodes.length ? (
            visibleNodes.map((node, index) => {
              const isSelected = selected === node.value;
              const isExpanded = expanded.has(node.value) || Boolean(normalizedQuery);
              return (
                <div
                  className={cn("mf-tree-select__row", isSelected && "is-selected")}
                  key={node.value}
                  style={{ "--mf-tree-level": node.level - 1 } as CSSProperties}
                >
                  <button
                    ref={(element) => {
                      if (element) itemRefs.current.set(node.value, element);
                      else itemRefs.current.delete(node.value);
                    }}
                    type="button"
                    role="treeitem"
                    aria-level={node.level}
                    aria-selected={isSelected}
                    aria-expanded={node.children?.length ? isExpanded : undefined}
                    disabled={node.disabled}
                    tabIndex={index === activeIndex ? 0 : -1}
                    className="mf-tree-select__item"
                    onFocus={() => setActiveIndex(index)}
                    onClick={() => selectNode(node)}
                    onKeyDown={(event) => handleTreeKeyDown(event, node)}
                  >
                    <span
                      className={cn(
                        "mf-tree-select__toggle",
                        !node.children?.length && "is-empty",
                        isExpanded && "is-expanded",
                      )}
                      aria-hidden="true"
                      onClick={(event) => {
                        event.stopPropagation();
                        if (node.children?.length) toggleExpanded(node);
                      }}
                    >
                      <ChevronRight size={12} />
                    </span>
                    <span className="mf-tree-select__copy">
                      <span>{node.label}</span>
                      {node.description ? <small>{node.description}</small> : null}
                    </span>
                    {isSelected ? <Check size={13} aria-hidden="true" /> : null}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="mf-combobox__empty">
              {emptyMessage ?? messages.forms.noMatchingNodes}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export interface FileInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "onChange" | "size"
> {
  value?: File[];
  defaultValue?: File[];
  onFilesChange?: (files: File[]) => void;
  label?: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
  size?: ControlSize;
}

function fileSizeLabel(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(
  (
    {
      value,
      defaultValue = [],
      onFilesChange,
      label,
      description,
      invalid,
      size,
      disabled,
      multiple,
      className,
      id,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const descriptionId = description ? `${inputId}-description` : undefined;
    const internalRef = useRef<HTMLInputElement>(null);
    const [files, setFiles] = useControllableState({
      value,
      defaultValue,
      onChange: onFilesChange,
    });
    useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    return (
      <div
        className={cn(
          "mf-file-input",
          controlSizeClass(size),
          disabled && "is-disabled",
          className,
        )}
      >
        <input
          ref={internalRef}
          id={inputId}
          type="file"
          className="mf-file-input__native"
          disabled={disabled}
          multiple={multiple}
          {...props}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [props["aria-describedby"], descriptionId].filter(Boolean).join(" ") ||
            undefined
          }
          onChange={(event) => {
            const next = event.target.files ? Array.from(event.target.files) : [];
            setFiles(multiple ? next : next.slice(0, 1));
          }}
        />
        <label htmlFor={inputId} className="mf-file-input__trigger">
          <FileUp size={14} aria-hidden="true" />
          <span>{label ?? messages.forms.chooseFiles}</span>
        </label>
        {files.length ? (
          <ul className="mf-file-input__list" aria-label={messages.forms.selectedFiles}>
            {files.map((file, index) => (
              <li key={`${file.name}-${file.lastModified}-${index}`}>
                <span>{file.name}</span>
                <small>{fileSizeLabel(file.size)}</small>
                <button
                  type="button"
                  aria-label={messages.forms.removeFile(file.name)}
                  disabled={disabled}
                  onClick={() => {
                    setFiles(files.filter((_, fileIndex) => fileIndex !== index));
                    if (internalRef.current) internalRef.current.value = "";
                  }}
                >
                  <X size={11} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {description ? (
          <p className="mf-file-input__description" id={descriptionId}>
            {description}
          </p>
        ) : null}
      </div>
    );
  },
);
FileInput.displayName = "FileInput";
