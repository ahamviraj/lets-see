"use client";

import { useSyncExternalStore } from "react";

export type ThemeId = "daylight" | "obsidian" | "slate" | "sage" | "rose";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  shortName: string;
  mode: "light" | "dark";
  swatchBg: string;
  swatchAccent: string;
}

export const THEME_STORAGE_KEY = "lets-see:theme";
const THEME_EVENT = "lets-see:theme-change";
export const DEFAULT_THEME: ThemeId = "daylight";

export const THEMES: readonly ThemeMeta[] = [
  {
    id: "daylight",
    name: "Warm Daylight Studio",
    shortName: "Daylight",
    mode: "light",
    swatchBg: "#FAF8F5",
    swatchAccent: "#D97706",
  },
  {
    id: "obsidian",
    name: "Midnight Obsidian",
    shortName: "Obsidian",
    mode: "dark",
    swatchBg: "#090D16",
    swatchAccent: "#F59E0B",
  },
  {
    id: "slate",
    name: "Executive Slate",
    shortName: "Slate",
    mode: "dark",
    swatchBg: "#0F172A",
    swatchAccent: "#38BDF8",
  },
  {
    id: "sage",
    name: "Botanical Sage",
    shortName: "Sage",
    mode: "light",
    swatchBg: "#F4F6F4",
    swatchAccent: "#2D6A4F",
  },
  {
    id: "rose",
    name: "Editorial Rose & Plum",
    shortName: "Rose",
    mode: "light",
    swatchBg: "#FFF5F7",
    swatchAccent: "#BE185D",
  },
] as const;

export function isValidThemeId(value: string | null): value is ThemeId {
  return (
    value === "daylight" ||
    value === "obsidian" ||
    value === "slate" ||
    value === "sage" ||
    value === "rose"
  );
}

function getThemeSnapshot(): ThemeId {
  if (typeof window === "undefined") return DEFAULT_THEME;
  const domAttr = document.documentElement.getAttribute("data-theme");
  if (isValidThemeId(domAttr)) return domAttr;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeId(stored)) return stored;
  } catch {
    // ignore storage access issues
  }
  return DEFAULT_THEME;
}

function getServerThemeSnapshot(): ThemeId {
  return DEFAULT_THEME;
}

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(THEME_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(THEME_EVENT, handler);
  };
}

export function applyTheme(themeId: ThemeId) {
  if (typeof window === "undefined") return;
  document.documentElement.setAttribute("data-theme", themeId);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function useAppTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );
  return { theme, setTheme: applyTheme, themes: THEMES };
}
