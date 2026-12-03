import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Command, Search } from "lucide-react";
import { Kbd } from "./primitives";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./overlays";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { cn } from "./utils";

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  group?: string;
  keywords?: string[];
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  onSelect: () => void | Promise<void>;
}

export interface CommandPaletteProps {
  commands: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  shortcut?: boolean;
  showTrigger?: boolean;
  triggerLabel?: string;
  placeholder?: string;
  emptyMessage?: string;
  onCommandError?: (error: unknown, command: CommandItem) => void;
  className?: string;
}

export function CommandPalette({
  commands,
  open,
  defaultOpen = false,
  onOpenChange,
  shortcut = true,
  showTrigger = false,
  triggerLabel,
  placeholder,
  emptyMessage,
  onCommandError,
  className,
}: CommandPaletteProps) {
  const { messages } = useLocale();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const openCommands = useCallback(
    (returnFocus?: HTMLElement | null) => {
      restoreFocusRef.current =
        returnFocus ??
        triggerRef.current ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      setOpen(true);
    },
    [setOpen],
  );

  const closeCommands = useCallback(() => {
    const target = restoreFocusRef.current;
    setOpen(false);
    if (target) {
      window.setTimeout(() => target.focus(), 0);
    }
  }, [setOpen]);

  useEffect(() => {
    if (!shortcut) return;
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isOpen) closeCommands();
        else openCommands(triggerRef.current);
      }
    };
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [closeCommands, isOpen, openCommands, shortcut]);

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setActiveIndex(0);
      setErrorMessage(null);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return commands.filter((command) => !command.disabled);
    return commands.filter((command) => {
      if (command.disabled) return false;
      return (
        command.label.toLocaleLowerCase().includes(normalized) ||
        command.description?.toLocaleLowerCase().includes(normalized) ||
        command.group?.toLocaleLowerCase().includes(normalized) ||
        command.keywords?.some((keyword) =>
          keyword.toLocaleLowerCase().includes(normalized),
        )
      );
    });
  }, [commands, query]);

  const run = async (command: CommandItem) => {
    if (command.disabled) return;
    setErrorMessage(null);
    closeCommands();
    try {
      await command.onSelect();
    } catch (error) {
      if (onCommandError) {
        onCommandError(error, command);
      } else {
        setErrorMessage(messages.navigation.commandError);
        openCommands(restoreFocusRef.current);
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        filtered.length ? Math.min(filtered.length - 1, index + 1) : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      void run(filtered[activeIndex]);
    }
  };

  let previousGroup: string | undefined;

  return (
    <>
      {showTrigger ? (
        <button
          ref={triggerRef}
          type="button"
          className={cn("mf-command-trigger", className)}
          aria-label={`${triggerLabel ?? messages.navigation.openCommands} ⌘K`}
          onClick={() => openCommands()}
        >
          <Search size={14} aria-hidden="true" />
          <span>{triggerLabel ?? messages.navigation.openCommands}</span>
          <Kbd>
            <Command size={10} aria-hidden="true" />K
          </Kbd>
        </button>
      ) : null}
      <Dialog
        open={isOpen}
        onOpenChange={(nextOpen) => {
          if (nextOpen) openCommands();
          else closeCommands();
        }}
      >
        <DialogContent className="mf-command-palette" aria-describedby={undefined}>
          <DialogTitle className="mf-visually-hidden">
            {messages.navigation.openCommands}
          </DialogTitle>
          <DialogDescription className="mf-visually-hidden">
            {placeholder ?? messages.navigation.commandPlaceholder}
          </DialogDescription>
          <div className="mf-command-palette__search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={inputRef}
              autoFocus
              role="combobox"
              aria-label={placeholder ?? messages.navigation.commandPlaceholder}
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={
                filtered[activeIndex]
                  ? `${listId}-${filtered[activeIndex].id}`
                  : undefined
              }
              value={query}
              placeholder={placeholder ?? messages.navigation.commandPlaceholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="mf-command-palette__list" id={listId} role="listbox">
            {errorMessage ? (
              <div className="mf-command-palette__error" role="alert">
                {errorMessage}
              </div>
            ) : null}
            {filtered.length ? (
              filtered.map((command, index) => {
                const showGroup = command.group && command.group !== previousGroup;
                previousGroup = command.group;
                return (
                  <div className="mf-command-palette__option-wrap" key={command.id}>
                    {showGroup ? (
                      <div className="mf-command-palette__group">{command.group}</div>
                    ) : null}
                    <button
                      type="button"
                      id={`${listId}-${command.id}`}
                      role="option"
                      aria-selected={index === activeIndex}
                      tabIndex={-1}
                      className={cn(
                        "mf-command-palette__option",
                        index === activeIndex && "is-active",
                      )}
                      disabled={command.disabled}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => void run(command)}
                    >
                      {command.icon ? (
                        <span className="mf-command-palette__icon">{command.icon}</span>
                      ) : (
                        <span className="mf-command-palette__icon">
                          <Search size={13} aria-hidden="true" />
                        </span>
                      )}
                      <span className="mf-command-palette__copy">
                        <span>{command.label}</span>
                        {command.description ? (
                          <small>{command.description}</small>
                        ) : null}
                      </span>
                      {command.shortcut ? <Kbd>{command.shortcut}</Kbd> : null}
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="mf-command-palette__empty">
                {emptyMessage ?? messages.navigation.noCommands}
              </div>
            )}
          </div>
          <div className="mf-command-palette__footer">
            {messages.navigation.commandKeyboardHint}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
