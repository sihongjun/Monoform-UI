import type { HTMLAttributes } from "react";
import { useLocale } from "./locale";
import { useTheme } from "./theme";
import { cn } from "./utils";

export type ThemePortalProps = HTMLAttributes<HTMLDivElement>;

export function ThemePortal({ className, ...props }: ThemePortalProps) {
  const { resolvedMode, density, colorScheme } = useTheme();
  const { locale } = useLocale();
  return (
    <div
      className={cn("mf-root", "mf-portal-surface", className)}
      data-mf-theme={resolvedMode}
      data-mf-density={density}
      data-mf-color-scheme={colorScheme}
      lang={locale}
      {...props}
    />
  );
}
