import { create } from "zustand";
import { DARK_THEMES, DEFAULT_THEME, THEMES, THEME_META } from "../constants/index.js";

const STORAGE_KEY = "chat-theme";

const resolveTheme = (value) => (THEMES.includes(value) ? value : DEFAULT_THEME);

export const applyTheme = (theme) => {
  if (typeof document === "undefined") return;
  const resolved = resolveTheme(theme);
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.classList.toggle("dark", DARK_THEMES.has(resolved));

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor && THEME_META[resolved]) {
    metaThemeColor.setAttribute("content", THEME_META[resolved].metaColor);
  }
};

const getInitialTheme = () => {
  if (typeof window === "undefined") return DEFAULT_THEME;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  const resolved = resolveTheme(saved);
  if (saved !== resolved) {
    window.localStorage.setItem(STORAGE_KEY, resolved);
  }
  applyTheme(resolved);
  return resolved;
};

export const useThemeStore = create((set) => ({
  theme: getInitialTheme(),
  setTheme: (newTheme) => {
    const resolved = resolveTheme(newTheme);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, resolved);
    }
    applyTheme(resolved);
    set({ theme: resolved });
  },
}));
