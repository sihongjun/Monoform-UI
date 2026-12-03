import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
} from "react";
import { LocaleProvider, type MonoformMessageOverrides } from "./locale";
import { cn } from "./utils";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedThemeMode = Exclude<ThemeMode, "system">;
export type Density = "comfortable" | "compact";
export type ColorScheme = "ember" | "cobalt" | "jade" | "magenta" | "olive";

export interface ThemeContextValue {
  mode: ThemeMode;
  resolvedMode: ResolvedThemeMode;
  density: Density;
  colorScheme: ColorScheme;
  setMode: (mode: ThemeMode) => void;
  setDensity: (density: Density) => void;
  setColorScheme: (colorScheme: ColorScheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemMode(): ResolvedThemeMode {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export interface ThemeProviderProps extends HTMLAttributes<HTMLDivElement> {
  initialMode?: ThemeMode;
  initialDensity?: Density;
  initialColorScheme?: ColorScheme;
  locale?: string;
  messages?: MonoformMessageOverrides;
}

export const ThemeProvider = forwardRef<HTMLDivElement, ThemeProviderProps>(
  (
    {
      initialMode = "system",
      initialDensity = "comfortable",
      initialColorScheme = "ember",
      locale = "zh-CN",
      messages,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const [mode, setMode] = useState<ThemeMode>(initialMode);
    const [density, setDensity] = useState<Density>(initialDensity);
    const [colorScheme, setColorScheme] = useState<ColorScheme>(initialColorScheme);
    const [systemMode, setSystemMode] = useState<ResolvedThemeMode>(getSystemMode);

    useEffect(() => {
      const query = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => setSystemMode(query.matches ? "dark" : "light");
      query.addEventListener("change", handleChange);
      handleChange();
      return () => query.removeEventListener("change", handleChange);
    }, []);

    const resolvedMode = mode === "system" ? systemMode : mode;
    const value = useMemo<ThemeContextValue>(
      () => ({
        mode,
        resolvedMode,
        density,
        colorScheme,
        setMode,
        setDensity,
        setColorScheme,
      }),
      [colorScheme, density, mode, resolvedMode],
    );

    return (
      <LocaleProvider locale={locale} messages={messages}>
        <ThemeContext.Provider value={value}>
          <div
            ref={ref}
            className={cn("mf-root", className)}
            data-mf-theme={resolvedMode}
            data-mf-density={density}
            data-mf-color-scheme={colorScheme}
            lang={locale}
            {...props}
          >
            {children}
          </div>
        </ThemeContext.Provider>
      </LocaleProvider>
    );
  },
);

ThemeProvider.displayName = "ThemeProvider";

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider.");
  return context;
}
