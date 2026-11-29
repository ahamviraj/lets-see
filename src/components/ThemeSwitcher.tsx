"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";
import { useAppTheme } from "@/lib/theme";

interface ThemeSwitcherProps {
  compact?: boolean;
}

export function ThemeSwitcher({ compact = false }: ThemeSwitcherProps) {
  const { theme, setTheme, themes } = useAppTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeMeta = themes.find((t) => t.id === theme) ?? themes[0];

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Color theme: ${activeMeta.name}. Change theme`}
        title={`Theme: ${activeMeta.name}`}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-subtle bg-surface hover:border-brand text-xs font-bold text-ink transition-all cursor-pointer ${
          compact ? "px-2.5 py-1.5" : "px-3 py-2"
        }`}
      >
        <span
          className="w-3.5 h-3.5 rounded-full border border-ink/25 shrink-0"
          style={{
            background: `linear-gradient(135deg, ${activeMeta.swatchBg} 48%, ${activeMeta.swatchAccent} 52%)`,
          }}
        />
        <span className={compact ? "hidden sm:inline" : "inline"}>
          {activeMeta.shortName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-200 ${
            open ? "rotate-180 text-brand" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose color theme"
          className="animate-scale-in absolute right-0 mt-2 w-56 sm:w-64 max-w-[calc(100vw-2rem)] bg-surface border border-subtle rounded-2xl shadow-xl p-1.5 z-50"
        >
          <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-soft mb-1">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-brand-ink flex items-center gap-1.5">
              <Palette className="w-3 h-3" />
              Color Themes
            </span>
            <span className="font-mono text-[10px] font-bold text-ink-muted">
              5 PRESETS
            </span>
          </div>

          <div className="space-y-0.5">
            {themes.map((t) => {
              const isSelected = theme === t.id;
              return (
                <button
                  key={t.id}
                  role="option"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-brand-soft text-brand-ink"
                      : "hover:bg-canvas text-ink"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-4 h-4 rounded-full border border-ink/25 shrink-0 shadow-xs"
                      style={{
                        background: `linear-gradient(135deg, ${t.swatchBg} 48%, ${t.swatchAccent} 52%)`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold truncate">
                        {t.name}
                      </div>
                      <div className="font-mono text-[9.5px] uppercase text-ink-muted">
                        {t.mode} mode
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-brand shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
