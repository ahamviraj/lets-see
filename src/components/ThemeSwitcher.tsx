"use client";

import { Palette } from "lucide-react";
import { useAppTheme } from "@/lib/theme";

interface ThemeSwitcherProps {
  compact?: boolean;
}

export function ThemeSwitcher({ compact = false }: ThemeSwitcherProps) {
  const { theme, setTheme, themes } = useAppTheme();

  return (
    <div
      role="group"
      aria-label="Color theme selector"
      className="inline-flex items-center gap-1 p-1 rounded-full bg-muted border border-subtle"
    >
      <span className="sr-only">Select color theme</span>
      <Palette className="w-3.5 h-3.5 text-ink-muted ml-1.5 mr-0.5 hidden sm:inline shrink-0" />
      {themes.map((t) => {
        const isActive = theme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => setTheme(t.id)}
            title={`${t.name} (${t.mode})`}
            aria-label={`Switch to ${t.name} theme`}
            aria-pressed={isActive}
            className={`group inline-flex items-center gap-1.5 rounded-full transition-all cursor-pointer ${
              compact ? "p-1 sm:px-2 sm:py-1" : "p-1.5 sm:px-2.5 sm:py-1"
            } ${
              isActive
                ? "bg-surface text-ink shadow-xs ring-1 ring-brand"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-ink/20 relative overflow-hidden shrink-0"
              style={{
                background: `linear-gradient(135deg, ${t.swatchBg} 50%, ${t.swatchAccent} 50%)`,
              }}
            />
            {!compact && (
              <span
                className={`text-[11px] font-bold hidden xl:inline ${
                  isActive ? "text-ink" : "text-ink-muted group-hover:text-ink"
                }`}
              >
                {t.shortName}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
