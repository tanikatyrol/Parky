"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  LANGUAGE_STORAGE_KEY,
  translate,
  type Language,
  type TranslationKey,
  type Translator,
} from "@/lib/i18n/strings";
import { saveLanguage } from "@/lib/actions/language";

/** One year, site-wide, lax — the server reads it on every request. */
function writeLanguageCookie(language: Language) {
  document.cookie = `${LANGUAGE_COOKIE}=${language}; path=/; max-age=31536000; samesite=lax`;
}

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: Translator;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Holds the driver's language for the signed-in app. The cookie means the
 * server renders the right language on the next request — no flash of English
 * — while `setLanguage` updates the screen instantly.
 */
export function LanguageProvider({
  initialLanguage,
  children,
}: {
  initialLanguage: Language;
  children: React.ReactNode;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  // Keep the document's language honest for screen readers and hyphenation.
  // On a device where the language came from the account rather than a cookie
  // (new phone, cleared storage) this also plants the cookie, so later requests
  // render straight from it instead of querying the profile again.
  useEffect(() => {
    document.documentElement.lang = language;
    const stored = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${LANGUAGE_COOKIE}=`));
    if (stored !== `${LANGUAGE_COOKIE}=${language}`) {
      writeLanguageCookie(language);
    }
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    writeLanguageCookie(next);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Private mode — the cookie still carries the choice.
    }
    document.documentElement.lang = next;
    // Follows the driver onto their next device. Guests just skip this.
    void saveLanguage(next).catch(() => {});
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key: TranslationKey, vars?: Record<string, string | number>) =>
        translate(language, key, vars),
    }),
    [language, setLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

/**
 * Public screens sit outside the provider; they render English rather than
 * throwing, so a shared component can be used anywhere.
 */
export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (context) return context;
  return {
    language: DEFAULT_LANGUAGE,
    setLanguage: () => {},
    t: (key: TranslationKey, vars?: Record<string, string | number>) =>
      translate(DEFAULT_LANGUAGE, key, vars),
  };
}
