import type React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useTranslation } from "react-i18next";

export type ColorMode = "light" | "dark";
export type SiteLang = "zh" | "en";

interface DesignSystemState {
  theme: ColorMode;
  toggleTheme: () => void;
  setTheme: (next: ColorMode) => void;
  lang: SiteLang;
  toggleLang: () => void;
  setLang: (next: SiteLang) => void;
  isEn: boolean;
  isDark: boolean;
  buildHref: (path: string) => string;
  /** Shared AI command palette state so Hero inline bar, ⌘K, and Dock stay synchronized */
  askOpen: boolean;
  setAskOpen: (open: boolean) => void;
  pendingAskQuery: string | null;
  openAskWithQuery: (query?: string) => void;
  consumePendingAskQuery: () => string | null;
}

const DesignSystemContext = createContext<DesignSystemState | undefined>(undefined);

function getInitialTheme(): ColorMode {
  try {
    const qp = new URLSearchParams(window.location.search).get("theme");
    if (qp === "dark" || qp === "light") return qp;
    const stored = localStorage.getItem("portfolio_theme");
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    /* noop */
  }
  return "light";
}

function getInitialLang(): SiteLang {
  try {
    const qp = new URLSearchParams(window.location.search).get("lang");
    if (qp === "en" || qp === "zh") return qp;
    const stored =
      localStorage.getItem("portfolio_lang") ||
      localStorage.getItem("ink_lang") ||
      localStorage.getItem("language");
    if (stored === "en" || stored === "zh") return stored;
  } catch {
    /* noop */
  }
  return "zh";
}

export const DesignSystemProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ColorMode>(getInitialTheme);
  const [lang, setLangState] = useState<SiteLang>(getInitialLang);
  const [askOpen, setAskOpen] = useState(false);
  const [pendingAskQuery, setPendingAskQuery] = useState<string | null>(null);
  const { i18n } = useTranslation();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("ink");
    root.classList.add("modern-site");
    root.removeAttribute("data-proto");
    root.setAttribute("data-theme", theme);
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    try {
      localStorage.setItem("portfolio_theme", theme);
      localStorage.setItem("ink_theme", theme);
      localStorage.setItem("darkMode", theme === "dark" ? "true" : "false");
    } catch {
      /* noop */
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "zh-CN");
    if (i18n.language !== lang) {
      void i18n.changeLanguage(lang);
    }
    try {
      localStorage.setItem("portfolio_lang", lang);
      localStorage.setItem("ink_lang", lang);
      localStorage.setItem("language", lang);
    } catch {
      /* noop */
    }
  }, [lang, i18n]);

  // Global Cmd+K / Ctrl+K shortcut for the AI command palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAskOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const syncQuery = useCallback((nextTheme: ColorMode, nextLang: SiteLang) => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("proto");
      url.searchParams.set("theme", nextTheme);
      url.searchParams.set("lang", nextLang);
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      /* noop */
    }
  }, []);

  const setTheme = useCallback(
    (next: ColorMode) => {
      setThemeState(next);
      syncQuery(next, lang);
    },
    [lang, syncQuery]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  const setLang = useCallback(
    (next: SiteLang) => {
      setLangState(next);
      syncQuery(theme, next);
    },
    [theme, syncQuery]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "zh" : "en");
  }, [lang, setLang]);

  const openAskWithQuery = useCallback((query?: string) => {
    const trimmed = query?.trim();
    if (trimmed) {
      setPendingAskQuery(trimmed);
    }
    setAskOpen(true);
  }, []);

  const consumePendingAskQuery = useCallback(() => {
    const q = pendingAskQuery;
    setPendingAskQuery(null);
    return q;
  }, [pendingAskQuery]);

  const buildHref = useCallback(
    (path: string) => {
      const [base, hash] = path.split("#");
      const sep = base.includes("?") ? "&" : "?";
      return `${base}${sep}lang=${lang}&theme=${theme}${hash ? `#${hash}` : ""}`;
    },
    [lang, theme]
  );

  const value = useMemo<DesignSystemState>(
    () => ({
      theme,
      toggleTheme,
      setTheme,
      lang,
      toggleLang,
      setLang,
      isEn: lang === "en",
      isDark: theme === "dark",
      buildHref,
      askOpen,
      setAskOpen,
      pendingAskQuery,
      openAskWithQuery,
      consumePendingAskQuery,
    }),
    [
      theme,
      toggleTheme,
      setTheme,
      lang,
      toggleLang,
      setLang,
      buildHref,
      askOpen,
      pendingAskQuery,
      openAskWithQuery,
      consumePendingAskQuery,
    ]
  );

  return (
    <MotionConfig reducedMotion="user">
      <DesignSystemContext.Provider value={value}>{children}</DesignSystemContext.Provider>
    </MotionConfig>
  );
};

export function useDesignSystem(): DesignSystemState {
  const ctx = useContext(DesignSystemContext);
  if (!ctx) {
    throw new Error("useDesignSystem must be used within DesignSystemProvider");
  }
  return ctx;
}
