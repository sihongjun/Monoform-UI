import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as SelectPrimitive from "@radix-ui/react-select";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { Check, ChevronDown, Eye, EyeOff, Minus, Plus, Search, X } from "lucide-react";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { controlSizeClass, type ControlSize } from "./sizes";
import { useTheme } from "./theme";
import { cn } from "./utils";

export interface FieldProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  htmlFor?: string;
  className?: string;
  children: ReactElement;
}

export function Field({
  label,
  hint,
  error,
  required,
  htmlFor,
  className,
  children,
}: FieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const child = Children.only(children);

  if (!isValidElement(child)) return children;

  const childProps = child.props as {
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
    "aria-required"?: boolean;
    width?: "full" | "auto";
  };
  const describedBy = [childProps["aria-describedby"], hintId, errorId]
    .filter(Boolean)
    .join(" ");
  const control = cloneElement(child, {
    id,
    "aria-describedby": describedBy || undefined,
    "aria-invalid": error ? true : childProps["aria-invalid"],
    "aria-required": required || childProps["aria-required"],
    ...(child.type === Select && childProps.width === undefined
      ? { width: "full" as const }
      : {}),
  } as Record<string, unknown>);

  return (
    <div className={cn("mf-field", className)}>
      {label ? (
        <label className="mf-field__label" htmlFor={id}>
          {label}
          {required ? (
            <span className="mf-field__required" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {control}
      {error ? (
        <p className="mf-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p className="mf-field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  invalid?: boolean;
  size?: ControlSize;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ invalid, size, className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "mf-input",
        controlSizeClass(size),
        invalid && "mf-input--invalid",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export interface TextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "size"
> {
  invalid?: boolean;
  size?: ControlSize;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ invalid, size, className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "mf-textarea",
        controlSizeClass(size),
        invalid && "mf-input--invalid",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";

export interface SearchInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "value" | "defaultValue" | "size"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
  size?: ControlSize;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      defaultValue = "",
      onValueChange,
      onClear,
      placeholder,
      size,
      className,
      disabled,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const [currentValue, setCurrentValue] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });

    return (
      <div
        className={cn(
          "mf-search",
          controlSizeClass(size),
          disabled && "is-disabled",
          className,
        )}
      >
        <Search className="mf-search__icon" size={15} aria-hidden="true" />
        <input
          ref={ref}
          type="search"
          className="mf-search__input"
          value={currentValue}
          placeholder={placeholder ?? messages.forms.searchPlaceholder}
          disabled={disabled}
          onChange={(event) => setCurrentValue(event.target.value)}
          {...props}
        />
        {currentValue ? (
          <button
            type="button"
            className="mf-search__clear"
            aria-label={messages.forms.clearSearch}
            onClick={() => {
              setCurrentValue("");
              onClear?.();
            }}
          >
            <X size={13} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    );
  },
);
SearchInput.displayName = "SearchInput";

export interface PasswordInputProps extends Omit<InputProps, "type"> {
  visibleLabel?: string;
  hiddenLabel?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, visibleLabel, hiddenLabel, disabled, size, ...props }, ref) => {
    const { messages } = useLocale();
    const [visible, setVisible] = useState(false);
    return (
      <div
        className={cn(
          "mf-password",
          controlSizeClass(size),
          disabled && "is-disabled",
          className,
        )}
      >
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          className="mf-password__input"
          disabled={disabled}
          size={size}
          {...props}
        />
        <button
          type="button"
          className="mf-password__toggle"
          aria-label={
            visible
              ? (visibleLabel ?? messages.forms.hidePassword)
              : (hiddenLabel ?? messages.forms.showPassword)
          }
          aria-pressed={visible}
          disabled={disabled}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? (
            <EyeOff size={15} aria-hidden="true" />
          ) : (
            <Eye size={15} aria-hidden="true" />
          )}
        </button>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export interface NumberInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "onChange" | "size"
> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: ControlSize;
  invalid?: boolean;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      min,
      max,
      step = 1,
      size,
      invalid,
      className,
      disabled,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const [currentValue, setCurrentValue] = useControllableState({
      value,
      defaultValue: defaultValue ?? min ?? 0,
      onChange: onValueChange,
    });
    const clamp = (next: number) =>
      Math.min(
        max ?? Number.POSITIVE_INFINITY,
        Math.max(min ?? Number.NEGATIVE_INFINITY, next),
      );
    const setValue = (next: number) =>
      setCurrentValue(clamp(Number.isFinite(next) ? next : 0));

    return (
      <div
        className={cn(
          "mf-number",
          controlSizeClass(size),
          invalid && "mf-input--invalid",
          disabled && "is-disabled",
          className,
        )}
      >
        <button
          type="button"
          className="mf-number__button"
          aria-label={messages.forms.decreaseValue}
          disabled={disabled || (min !== undefined && currentValue <= min)}
          onClick={() => setValue(currentValue - step)}
        >
          <Minus size={13} aria-hidden="true" />
        </button>
        <input
          ref={ref}
          type="number"
          className="mf-number__input"
          value={currentValue}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(event) => setValue(Number(event.target.value))}
          {...props}
        />
        <button
          type="button"
          className="mf-number__button"
          aria-label={messages.forms.increaseValue}
          disabled={disabled || (max !== undefined && currentValue >= max)}
          onClick={() => setValue(currentValue + step)}
        >
          <Plus size={13} aria-hidden="true" />
        </button>
      </div>
    );
  },
);
NumberInput.displayName = "NumberInput";

export interface CheckboxProps extends Omit<
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
  "size"
> {
  size?: ControlSize;
}

export const Checkbox = forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, children, size, ...props }, ref) => (
  <label className={cn("mf-checkbox-row", controlSizeClass(size), className)}>
    <CheckboxPrimitive.Root ref={ref} className="mf-checkbox" {...props}>
      <CheckboxPrimitive.Indicator className="mf-checkbox__indicator">
        <Check size={12} strokeWidth={2.4} aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
    {children ? <span className="mf-checkbox__label">{children}</span> : null}
  </label>
));
Checkbox.displayName = "Checkbox";

export interface SwitchProps extends Omit<
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>,
  "size"
> {
  size?: ControlSize;
}

export const Switch = forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(({ className, size, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn("mf-switch", controlSizeClass(size), className)}
    {...props}
  >
    <SwitchPrimitive.Thumb className="mf-switch__thumb" />
  </SwitchPrimitive.Root>
));
Switch.displayName = "Switch";

export interface RadioGroupProps extends Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>,
  "size"
> {
  size?: ControlSize;
}

export const RadioGroup = forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  RadioGroupProps
>(({ className, size, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    className={cn("mf-radio-group", controlSizeClass(size), className)}
    {...props}
  />
));
RadioGroup.displayName = "RadioGroup";

export interface RadioGroupItemProps extends React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitive.Item
> {
  label: ReactNode;
  description?: ReactNode;
  size?: ControlSize;
}

export const RadioGroupItem = forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Item>,
  RadioGroupItemProps
>(({ label, description, className, id, value, size, ...props }, ref) => {
  const generatedId = useId();
  const itemId = id ?? generatedId;
  return (
    <div className={cn("mf-radio-row", controlSizeClass(size), className)}>
      <RadioGroupPrimitive.Item
        ref={ref}
        id={itemId}
        value={value}
        className="mf-radio"
        {...props}
      >
        <RadioGroupPrimitive.Indicator className="mf-radio__indicator" />
      </RadioGroupPrimitive.Item>
      <label htmlFor={itemId} className="mf-radio__copy">
        <span className="mf-radio__label">{label}</span>
        {description ? (
          <span className="mf-radio__description">{description}</span>
        ) : null}
      </label>
    </div>
  );
});
RadioGroupItem.displayName = "RadioGroupItem";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  size?: ControlSize;
  width?: "full" | "auto";
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  disabled,
  size,
  width = "auto",
  name,
  id,
  className,
  ...ariaProps
}: SelectProps) {
  const { resolvedMode, density, colorScheme } = useTheme();
  const { messages } = useLocale();
  return (
    <SelectPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        id={id}
        className={cn(
          "mf-select__trigger",
          width === "auto" && "mf-select--auto",
          controlSizeClass(size),
          className,
        )}
        {...ariaProps}
      >
        <SelectPrimitive.Value placeholder={placeholder ?? messages.forms.selectOption} />
        <SelectPrimitive.Icon className="mf-select__icon">
          <ChevronDown size={14} aria-hidden="true" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <div
          className="mf-root"
          data-mf-theme={resolvedMode}
          data-mf-density={density}
          data-mf-color-scheme={colorScheme}
        >
          <SelectPrimitive.Content
            className="mf-select__content"
            position="popper"
            sideOffset={6}
          >
            <SelectPrimitive.Viewport className="mf-select__viewport">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="mf-select__item"
                >
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="mf-select__item-indicator">
                    <Check size={13} aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </div>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
