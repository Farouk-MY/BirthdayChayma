"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { TRANSLATIONS, type UiTranslations } from "@/src/i18n/translations";
import type { Locale } from "@/src/types";

const STORAGE_KEY = "olu-locale";
const LOCALE_EVENT = "olu-locale-change";

interface I18nContextValue {
  locale: Locale;
  isRtl: boolean;
  dir: "ltr" | "rtl";
  htmlLang: "en" | "ar-TN";
  t: UiTranslations;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function subscribeLocale(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCALE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCALE_EVENT, callback);
  };
}

function getClientLocaleSnapshot(): Locale {
  if (typeof window === "undefined") return "en";
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "tn" ? "tn" : "en";
  } catch {
    return "en";
  }
}

function getServerLocaleSnapshot(): Locale {
  return "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getClientLocaleSnapshot,
    getServerLocaleSnapshot
  );

  const setLocale = useCallback((next: Locale) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage may be restricted in private browsing
    }
    window.dispatchEvent(new Event(LOCALE_EVENT));
  }, []);

  const toggleLocale = useCallback(() => {
    const current = getClientLocaleSnapshot();
    setLocale(current === "en" ? "tn" : "en");
  }, [setLocale]);

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.documentElement.dir = t.dir;
    document.title = t.meta.title;
  }, [t.dir, t.htmlLang, t.meta.title]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      isRtl: locale === "tn",
      dir: t.dir,
      htmlLang: t.htmlLang,
      t,
      setLocale,
      toggleLocale,
    }),
    [locale, setLocale, t, toggleLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return ctx;
}
