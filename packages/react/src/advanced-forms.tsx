import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Search,
  UploadCloud,
  X,
} from "lucide-react";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { Popover, PopoverContent, PopoverTrigger } from "./overlays";
import { controlSizeClass, type ControlSize } from "./sizes";
import { cn } from "./utils";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

function useOptionSearch(options: ComboboxOption[], query: string) {
  return useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return options;
    return options.filter(
      (option) =>
        option.label.toLocaleLowerCase().includes(normalized) ||
        option.description?.toLocaleLowerCase().includes(normalized),
    );
  }, [options, query]);
}

interface OptionListProps {
  options: ComboboxOption[];
  selected: string[];
  multiple?: boolean;
  query: string;
  searchPlaceholder?: string;
  onQueryChange: (value: string) => void;
  onToggle: (value: string) => void;
}

function OptionList({
  options,
  selected,
  multiple = false,
  query,
  searchPlaceholder,
  onQueryChange,
  onToggle,
}: OptionListProps) {
  const { messages } = useLocale();
  const listId = useId().replaceAll(":", "");
  const filtered = useOptionSearch(options, query);
  const [activeIndex, setActiveIndex] = useState(0);
  const optionId = (index: number) => `${listId}-option-${index}`;

  useEffect(() => setActiveIndex(0), [query]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(filtered.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(0, index - 1));
    } else if (
      event.key === "Enter" &&
      filtered[activeIndex] &&
      !filtered[activeIndex].disabled
    ) {
      event.preventDefault();
      onToggle(filtered[activeIndex].value);
    }
  };

  return (
    <div className="mf-combobox__panel">
      <div className="mf-combobox__search">
        <Search size={14} aria-hidden="true" />
        <input
          autoFocus
          role="combobox"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={searchPlaceholder ?? messages.forms.searchOptions}
          aria-label={searchPlaceholder ?? messages.forms.searchOptions}
          aria-haspopup="listbox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={
            filtered[activeIndex] ? optionId(activeIndex) : undefined
          }
        />
      </div>
      <div
        className="mf-combobox__options"
        id={listId}
        role="listbox"
        aria-multiselectable={multiple}
      >
        {filtered.length ? (
          filtered.map((option, index) => {
            const isSelected = selected.includes(option.value);
            return (
              <button
                id={optionId(index)}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={cn(
                  "mf-combobox__option",
                  index === activeIndex && "is-active",
                )}
                disabled={option.disabled}
                key={option.value}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => onToggle(option.value)}
              >
                <span className="mf-combobox__option-copy">
                  <span>{option.label}</span>
                  {option.description ? <small>{option.description}</small> : null}
                </span>
                {isSelected ? <Check size={13} aria-hidden="true" /> : null}
              </button>
            );
          })
        ) : (
          <div className="mf-combobox__empty">{messages.forms.noMatchingOptions}</div>
        )}
      </div>
    </div>
  );
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  size?: ControlSize;
}

export function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  searchPlaceholder,
  disabled,
  size,
  className,
  ...ariaProps
}: ComboboxProps) {
  const { messages } = useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [currentValue, setCurrentValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const selected = options.find((option) => option.value === currentValue);
  const visibleLabel = selected?.label ?? placeholder ?? messages.forms.selectOption;
  const accessibleLabel = ariaProps["aria-label"]
    ? `${ariaProps["aria-label"]}: ${visibleLabel}`
    : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn("mf-combobox__trigger", controlSizeClass(size), className)}
          disabled={disabled}
          {...ariaProps}
          aria-label={accessibleLabel}
        >
          <span className={cn(!selected && "is-placeholder")}>{visibleLabel}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="mf-combobox__content" align="start">
        <OptionList
          options={options}
          selected={currentValue ? [currentValue] : []}
          query={query}
          searchPlaceholder={searchPlaceholder}
          onQueryChange={setQuery}
          onToggle={(nextValue) => {
            setCurrentValue(nextValue);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

export interface MultiSelectProps {
  options: ComboboxOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  maxDisplay?: number;
  className?: string;
  "aria-label"?: string;
  size?: ControlSize;
}

export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder,
  disabled,
  size,
  maxDisplay = 2,
  className,
  ...ariaProps
}: MultiSelectProps) {
  const { messages } = useLocale();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const labels = selected
    .map((item) => options.find((option) => option.value === item)?.label)
    .filter(Boolean) as string[];
  const label = labels.length
    ? `${labels.slice(0, maxDisplay).join(", ")}${labels.length > maxDisplay ? ` +${labels.length - maxDisplay}` : ""}`
    : (placeholder ?? messages.forms.selectOptions);
  const accessibleLabel = ariaProps["aria-label"]
    ? `${ariaProps["aria-label"]}: ${label}`
    : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn("mf-combobox__trigger", controlSizeClass(size), className)}
          disabled={disabled}
          {...ariaProps}
          aria-label={accessibleLabel}
        >
          <span className={cn(!selected.length && "is-placeholder")}>{label}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="mf-combobox__content" align="start">
        <OptionList
          multiple
          options={options}
          selected={selected}
          query={query}
          onQueryChange={setQuery}
          onToggle={(nextValue) =>
            setSelected((current) =>
              current.includes(nextValue)
                ? current.filter((item) => item !== nextValue)
                : [...current, nextValue],
            )
          }
        />
        <div className="mf-combobox__footer">
          <span>{messages.common.selectedCount(selected.length)}</span>
          <button type="button" onClick={() => setSelected([])}>
            {messages.forms.clearSelection}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export interface TagInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size"
> {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  maxTags?: number;
  size?: ControlSize;
}

export function TagInput({
  value,
  defaultValue = [],
  onValueChange,
  maxTags = Number.POSITIVE_INFINITY,
  placeholder,
  disabled,
  size,
  className,
  ...props
}: TagInputProps) {
  const { messages } = useLocale();
  const [tags, setTags] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = (rawValue: string) => {
    const next = rawValue.trim().replace(/,$/, "");
    if (!next || tags.includes(next) || tags.length >= maxTags) {
      setDraft("");
      return;
    }
    setTags([...tags, next]);
    setDraft("");
  };

  return (
    // The nested input owns interaction; this wrapper click only redirects focus to it.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className={cn(
        "mf-tag-input",
        controlSizeClass(size),
        disabled && "is-disabled",
        className,
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((tag) => (
        <span className="mf-tag-input__tag" key={tag}>
          {tag}
          <button
            type="button"
            aria-label={messages.forms.removeTag(tag)}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              setTags(tags.filter((item) => item !== tag));
            }}
          >
            <X size={10} aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        className="mf-tag-input__field"
        value={draft}
        placeholder={tags.length ? "" : (placeholder ?? messages.forms.addTag)}
        disabled={disabled || tags.length >= maxTags}
        {...props}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            commit(draft);
          } else if (event.key === "Backspace" && !draft && tags.length) {
            setTags(tags.slice(0, -1));
          }
        }}
        onBlur={() => draft && commit(draft)}
      />
    </div>
  );
}

export interface UploadProps {
  value?: File[];
  defaultValue?: File[];
  onFilesChange?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  disabled?: boolean;
  className?: string;
  label?: ReactNode;
  description?: ReactNode;
  size?: ControlSize;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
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

export function Upload({
  value,
  defaultValue = [],
  onFilesChange,
  accept,
  multiple = true,
  maxSize = 10 * 1024 * 1024,
  disabled,
  className,
  label,
  description,
  size,
}: UploadProps) {
  const { messages } = useLocale();
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useControllableState({
    value,
    defaultValue,
    onChange: onFilesChange,
  });
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const acceptFiles = (incoming: FileList | File[]) => {
    const candidates = Array.from(incoming);
    const oversized = candidates.find((file) => file.size > maxSize);
    const invalidType = candidates.find((file) => !matchesAccept(file, accept));
    const allowed = candidates.filter(
      (file) => file.size <= maxSize && matchesAccept(file, accept),
    );
    if (invalidType) {
      setError(messages.forms.fileTypeNotAllowed(invalidType.name));
    } else if (oversized) {
      setError(messages.forms.filesTooLarge(formatBytes(maxSize)));
    } else {
      setError("");
    }
    if (!allowed.length) return;
    setFiles(multiple ? [...files, ...allowed] : allowed.slice(0, 1));
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) acceptFiles(event.dataTransfer.files);
  };

  return (
    <div
      className={cn(
        "mf-upload",
        controlSizeClass(size),
        disabled && "is-disabled",
        className,
      )}
    >
      <label
        htmlFor={inputId}
        className={cn("mf-upload__dropzone", dragging && "is-dragging")}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          ref={fileInputRef}
          id={inputId}
          className="mf-upload__input"
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(event) => {
            if (event.target.files) acceptFiles(event.target.files);
            if (fileInputRef.current) fileInputRef.current.value = "";
          }}
        />
        <span className="mf-upload__icon">
          <UploadCloud size={20} aria-hidden="true" />
        </span>
        <strong>{label ?? messages.forms.uploadFiles}</strong>
        <span>{description ?? messages.forms.uploadDescription}</span>
        <small>{messages.forms.maxFileSize(formatBytes(maxSize))}</small>
      </label>
      {files.length ? (
        <ul className="mf-upload__list" aria-label={messages.forms.selectedFiles}>
          {files.map((file, index) => (
            <li key={`${file.name}-${file.lastModified}-${index}`}>
              <FileText size={14} aria-hidden="true" />
              <span>{file.name}</span>
              <small>{formatBytes(file.size)}</small>
              <button
                type="button"
                aria-label={messages.forms.removeFile(file.name)}
                disabled={disabled}
                onClick={() =>
                  setFiles(files.filter((_, fileIndex) => fileIndex !== index))
                }
              >
                <X size={12} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p className="mf-upload__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;

function defaultWeekStartsOn(locale: string): WeekStartsOn {
  return locale.toLowerCase().startsWith("zh") ? 1 : 0;
}

function isSameDay(a?: Date, b?: Date) {
  return Boolean(
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate(),
  );
}

function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(date: Date | undefined, locale = "zh-CN") {
  return date
    ? new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(date)
    : "";
}

interface MonthGridProps {
  month: Date;
  selected?: Date;
  range?: DateRange;
  onSelect: (date: Date) => void;
  disabledDate?: (date: Date) => boolean;
  locale: string;
  weekStartsOn: WeekStartsOn;
}

function MonthGrid({
  month,
  selected,
  range,
  onSelect,
  disabledDate,
  locale,
  weekStartsOn,
}: MonthGridProps) {
  const first = startOfMonth(month);
  const startOffset = (first.getDay() - weekStartsOn + 7) % 7;
  const weekStart = addDays(first, -startOffset);
  const cells = Array.from({ length: 42 }, (_, index) =>
    addDays(first, index - startOffset),
  );
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(
      addDays(weekStart, index),
    ),
  );
  const today = new Date();

  return (
    <div
      className="mf-calendar__grid"
      aria-label={new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }).format(month)}
    >
      {weekdays.map((weekday, index) => (
        <span className="mf-calendar__weekday" key={`${weekday}-${index}`}>
          {weekday}
        </span>
      ))}
      {cells.map((date) => {
        const outside = date.getMonth() !== month.getMonth();
        const isSelected = isSameDay(date, selected);
        const isRangeStart = isSameDay(date, range?.from);
        const isRangeEnd = isSameDay(date, range?.to);
        const insideRange = Boolean(
          range?.from && range?.to && date > range.from && date < range.to,
        );
        const disabled = disabledDate?.(date);
        return (
          <button
            type="button"
            key={isoDate(date)}
            className={cn(
              "mf-calendar__day",
              outside && "is-outside",
              isSameDay(date, today) && "is-today",
              (isSelected || isRangeStart || isRangeEnd) && "is-selected",
              insideRange && "is-in-range",
            )}
            disabled={disabled}
            aria-label={formatDate(date, locale)}
            aria-pressed={isSelected || isRangeStart || isRangeEnd}
            onClick={() => onSelect(date)}
          >
            {date.getDate()}
          </button>
        );
      })}
    </div>
  );
}

export interface CalendarProps {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (value: Date | undefined) => void;
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  disabledDate?: (date: Date) => boolean;
  locale?: string;
  weekStartsOn?: WeekStartsOn;
  className?: string;
}

export function Calendar({
  value,
  defaultValue,
  onValueChange,
  month,
  defaultMonth,
  onMonthChange,
  disabledDate,
  locale,
  weekStartsOn,
  className,
}: CalendarProps) {
  const { locale: contextLocale, messages } = useLocale();
  const activeLocale = locale ?? contextLocale;
  const resolvedWeekStartsOn = weekStartsOn ?? defaultWeekStartsOn(activeLocale);
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [internalMonth, setInternalMonth] = useControllableState({
    value: month,
    defaultValue: defaultMonth ?? selected ?? new Date(),
    onChange: onMonthChange,
  });

  return (
    <div className={cn("mf-calendar", className)}>
      <div className="mf-calendar__header">
        <button
          type="button"
          aria-label={messages.forms.previousMonth}
          onClick={() => setInternalMonth(addMonths(internalMonth, -1))}
        >
          <ChevronLeft size={14} aria-hidden="true" />
        </button>
        <strong>
          {new Intl.DateTimeFormat(activeLocale, {
            month: "long",
            year: "numeric",
          }).format(internalMonth)}
        </strong>
        <button
          type="button"
          aria-label={messages.forms.nextMonth}
          onClick={() => setInternalMonth(addMonths(internalMonth, 1))}
        >
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
      <MonthGrid
        month={internalMonth}
        selected={selected}
        onSelect={setSelected}
        disabledDate={disabledDate}
        locale={activeLocale}
        weekStartsOn={resolvedWeekStartsOn}
      />
    </div>
  );
}

export interface DatePickerProps {
  value?: Date;
  defaultValue?: Date;
  defaultMonth?: Date;
  onValueChange?: (value: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  locale?: string;
  weekStartsOn?: WeekStartsOn;
  disabledDate?: (date: Date) => boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  size?: ControlSize;
}

export function DatePicker({
  value,
  defaultValue,
  defaultMonth,
  onValueChange,
  placeholder,
  disabled,
  size,
  locale,
  weekStartsOn,
  disabledDate,
  className,
  ...ariaProps
}: DatePickerProps) {
  const { locale: contextLocale, messages } = useLocale();
  const activeLocale = locale ?? contextLocale;
  const resolvedWeekStartsOn = weekStartsOn ?? defaultWeekStartsOn(activeLocale);
  const formatLocalizedDate = (
    input: Date | number,
    options?: Intl.DateTimeFormatOptions,
  ) => new Intl.DateTimeFormat(activeLocale, options).format(input);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const visibleLabel = selected
    ? formatLocalizedDate(selected, { year: "numeric", month: "short", day: "numeric" })
    : (placeholder ?? messages.forms.selectDate);
  const accessibleLabel = ariaProps["aria-label"]
    ? `${ariaProps["aria-label"]}: ${visibleLabel}`
    : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn("mf-datepicker__trigger", controlSizeClass(size), className)}
          disabled={disabled}
          {...ariaProps}
          aria-label={accessibleLabel}
        >
          <CalendarDays size={14} aria-hidden="true" />
          <span className={cn(!selected && "is-placeholder")}>{visibleLabel}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="mf-datepicker__content" align="start">
        <Calendar
          value={selected}
          defaultMonth={defaultMonth ?? selected}
          locale={activeLocale}
          disabledDate={disabledDate}
          weekStartsOn={resolvedWeekStartsOn}
          onValueChange={(next) => {
            setSelected(next);
            if (next) setOpen(false);
          }}
        />
        {selected ? (
          <button
            type="button"
            className="mf-datepicker__clear"
            onClick={() => {
              setSelected(undefined);
              setOpen(false);
            }}
          >
            {messages.forms.clearDate}
          </button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface DateRangePickerProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange) => void;
  placeholder?: string;
  disabled?: boolean;
  locale?: string;
  weekStartsOn?: WeekStartsOn;
  disabledDate?: (date: Date) => boolean;
  className?: string;
  "aria-label"?: string;
  size?: ControlSize;
}

export function DateRangePicker({
  value,
  defaultValue = {},
  onValueChange,
  placeholder,
  disabled,
  size,
  locale,
  weekStartsOn,
  disabledDate,
  className,
  ...ariaProps
}: DateRangePickerProps) {
  const { locale: contextLocale, messages } = useLocale();
  const activeLocale = locale ?? contextLocale;
  const resolvedWeekStartsOn = weekStartsOn ?? defaultWeekStartsOn(activeLocale);
  const formatLocalizedDate = (
    input: Date | number,
    options?: Intl.DateTimeFormatOptions,
  ) => new Intl.DateTimeFormat(activeLocale, options).format(input);
  const [open, setOpen] = useState(false);
  const [range, setRange] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [month, setMonth] = useState(range.from ?? new Date());

  const handleSelect = (date: Date) => {
    if (!range.from || range.to) {
      setRange({ from: date });
    } else if (date < range.from) {
      setRange({ from: date, to: range.from });
      setOpen(false);
    } else {
      setRange({ from: range.from, to: date });
      setOpen(false);
    }
  };

  const label = range.from
    ? `${formatLocalizedDate(range.from, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })}${
        range.to
          ? ` – ${formatLocalizedDate(range.to, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}`
          : ""
      }`
    : (placeholder ?? messages.forms.selectDateRange);
  const accessibleLabel = ariaProps["aria-label"]
    ? `${ariaProps["aria-label"]}: ${label}`
    : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn("mf-datepicker__trigger", controlSizeClass(size), className)}
          disabled={disabled}
          {...ariaProps}
          aria-label={accessibleLabel}
        >
          <CalendarDays size={14} aria-hidden="true" />
          <span className={cn(!range.from && "is-placeholder")}>{label}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="mf-datepicker__content" align="start">
        <div className="mf-datepicker__range-heading">
          <button
            type="button"
            aria-label={messages.forms.previousMonth}
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <strong>
            {new Intl.DateTimeFormat(activeLocale, {
              month: "long",
              year: "numeric",
            }).format(month)}
          </strong>
          <button
            type="button"
            aria-label={messages.forms.nextMonth}
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
        <MonthGrid
          month={month}
          range={range}
          onSelect={handleSelect}
          disabledDate={disabledDate}
          locale={activeLocale}
          weekStartsOn={resolvedWeekStartsOn}
        />
        <button
          type="button"
          className="mf-datepicker__clear"
          onClick={() => {
            setRange({});
            setOpen(false);
          }}
        >
          {messages.forms.clearRange}
        </button>
      </PopoverContent>
    </Popover>
  );
}
